import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";
import * as cart from "./redis";
import * as adapters from "./adapters";
import * as pointsEngine from "./pointsEngine";

const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== "admin") {
    throw new Error("Admin access required");
  }
  return next({ ctx });
});

export const appRouter = router({
  system: systemRouter,
  
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  // ============= CATEGORY API =============
  categories: router({
    list: publicProcedure.query(async () => {
      return await db.getAllCategories();
    }),
  }),

  // ============= PRODUCT API =============
  products: router({
    list: publicProcedure.query(async () => {
      const products = await db.getAllProducts();
      // Enrich with sizes for each product
      const enrichedProducts = await Promise.all(
        products.map(async (product) => {
          const sizes = await db.getProductSizes(product.id);
          return { ...product, sizes };
        })
      );
      return enrichedProducts;
    }),
    
    byCategory: publicProcedure
      .input(z.object({ categoryId: z.number() }))
      .query(async ({ input }) => {
        return await db.getProductsByCategory(input.categoryId);
      }),
    
    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const product = await db.getProductById(input.id);
        if (!product) throw new Error("Product not found");
        
        const sizes = await db.getProductSizes(input.id);
        const specifications = await db.getProductSpecifications(input.id);
        
        return { ...product, sizes, specifications };
      }),
  }),

  // ============= SPECIFICATION API =============
  specifications: router({
    groups: publicProcedure.query(async () => {
      return await db.getAllSpecificationGroups();
    }),
    
    options: publicProcedure
      .input(z.object({ groupId: z.number() }))
      .query(async ({ input }) => {
        return await db.getSpecificationOptions(input.groupId);
      }),
  }),

  // ============= CART API =============
  cart: router({
    get: protectedProcedure.query(async ({ ctx }) => {
      const items = await cart.getCart(ctx.user.id);
      
      // Enrich cart items with product details and toppings
      const enrichedItems = await Promise.all(
        items.map(async (item) => {
          const product = await db.getProductById(item.productId);
          const size = await db.getProductSizeById(item.sizeId);
          const toppings = await db.getProductToppings(item.productId);
          
          // Attach toppings to product object
          const enrichedProduct = product ? { ...product, toppings } : product;
          
          return { ...item, product: enrichedProduct, size };
        })
      );
      
      return enrichedItems;
    }),
    
    add: protectedProcedure
      .input(
        z.object({
          productId: z.number(),
          sizeId: z.number(),
          quantity: z.number().min(1),
          selectedSpecs: z.record(z.string(), z.any()),
        })
      )
      .mutation(async ({ ctx, input }) => {
        await cart.addToCart(ctx.user.id, input);
        return { success: true };
      }),
    
    update: protectedProcedure
      .input(
        z.object({
          productId: z.number(),
          sizeId: z.number(),
          quantity: z.number().min(0),
          selectedSpecs: z.record(z.string(), z.any()),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const { quantity, ...itemData } = input;
        await cart.updateCartItem(ctx.user.id, itemData, quantity);
        return { success: true };
      }),
    
    remove: protectedProcedure
      .input(
        z.object({
          productId: z.number(),
          sizeId: z.number(),
          selectedSpecs: z.record(z.string(), z.any()),
        })
      )
      .mutation(async ({ ctx, input }) => {
        await cart.removeFromCart(ctx.user.id, input);
        return { success: true };
      }),
    
    clear: protectedProcedure.mutation(async ({ ctx }) => {
      await cart.clearCart(ctx.user.id);
      return { success: true };
    }),
  }),

  // ============= ORDER API =============
  orders: router({
    create: protectedProcedure
      .input(
        z.object({
          prefixId: z.enum(["T", "P", "K", "M"]),
          deliveryMethod: z.enum(["pickup", "delivery"]),
          deliveryAddressId: z.number().optional(),
          couponId: z.number().optional(),
          usePoints: z.boolean().default(false),
        })
      )
      .mutation(async ({ ctx, input }) => {
        // Get cart items
        const cartItems = await cart.getCart(ctx.user.id);
        if (cartItems.length === 0) {
          throw new Error("Cart is empty");
        }

        // Calculate total amount and check for exclusion flags
        let totalAmount = 0;
        const orderItemsData = [];
        const productFlags: Array<{ isOnSale: boolean; isPromotional: boolean }> = [];

        for (const item of cartItems) {
          const product = await db.getProductById(item.productId);
          const size = await db.getProductSizeById(item.sizeId);
          
          if (!product || !size) {
            throw new Error("Invalid product or size");
          }

          // Track product flags for points exclusion rules
          productFlags.push({
            isOnSale: product.isOnSale || false,
            isPromotional: product.isPromotional || false,
          });

          let itemPrice = parseFloat(size.price);
          
          // Add specification price modifiers (BACKEND RE-CALCULATION)
          if (item.selectedSpecs.toppings && Array.isArray(item.selectedSpecs.toppings)) {
            for (const toppingId of item.selectedSpecs.toppings) {
              // Fetch the actual topping option from database
              const toppingOption = await db.getSpecificationOptionById(toppingId);
              if (toppingOption && toppingOption.priceModifier) {
                itemPrice += parseFloat(toppingOption.priceModifier);
              }
            }
          }

          const itemTotal = itemPrice * item.quantity;
          totalAmount += itemTotal;

          orderItemsData.push({
            productId: item.productId,
            sizeId: item.sizeId,
            quantity: item.quantity,
            unitPrice: itemPrice.toFixed(2),
            selectedSpecs: item.selectedSpecs,
          });
        }

        // Apply coupon discount
        let discountAmount = 0;
        if (input.couponId) {
          const userCoupons = await db.getUserCoupons(ctx.user.id);
          const coupon = userCoupons.find((c) => c.id === input.couponId && !c.isUsed);
          
          if (coupon) {
            if (coupon.type === "fixed") {
              discountAmount = parseFloat(coupon.value);
            } else if (coupon.type === "percentage") {
              discountAmount = (totalAmount * parseFloat(coupon.value)) / 100;
            }
          }
        }

        // Check points exclusion rules
        const exclusionFlags = pointsEngine.calculateOrderExclusionFlags(
          !!input.couponId,
          productFlags
        );

        // Calculate delivery fee
        const deliveryFee = input.deliveryMethod === "delivery" ? 15 : 0;
        totalAmount += deliveryFee;

        // Apply points redemption (full payment only) - only if allowed
        let pointsUsed = 0;
        const user = await db.getUserById(ctx.user.id);
        if (!user) throw new Error("User not found");

        const afterDiscount = totalAmount - discountAmount;
        
        if (input.usePoints && exclusionFlags.canUsePoints && user.pointsBalance >= afterDiscount) {
          pointsUsed = Math.ceil(afterDiscount);
          totalAmount = 0;
        } else {
          totalAmount -= discountAmount;
        }

        // Generate daily sequence
        const sequence = await db.getDailyOrderSequence(input.prefixId);
        const dailySequenceId = sequence.toString().padStart(3, "0");

        // Generate pickup code (4 digits)
        const pickupCode = Math.floor(1000 + Math.random() * 9000).toString();

        // Validate delivery address if delivery method is selected
        if (input.deliveryMethod === "delivery" && !input.deliveryAddressId) {
          throw new Error("Delivery address is required for delivery orders");
        }

        // Step 1: Create order
        const orderId = await db.createOrder({
          userId: ctx.user.id,
          prefixId: input.prefixId,
          dailySequenceId,
          pickupCode,
          totalAmount: totalAmount.toFixed(2),
          discountAmount: discountAmount.toFixed(2),
          deliveryFee: deliveryFee.toFixed(2),
          pointsUsed,
          couponId: input.couponId,
          deliveryMethod: input.deliveryMethod,
          deliveryAddressId: input.deliveryAddressId,
        });

        // Step 2: Pre-authorize payment (if not using full points)
        let paymentTxId: string | undefined;
        if (totalAmount > 0) {
          const authResult = await adapters.authorizePayment(totalAmount, ctx.user.id);
          
          if (!authResult.success) {
            await db.updateOrderStatus(orderId, "FAILED");
            throw new Error(authResult.error || "Payment authorization failed");
          }
          
          paymentTxId = authResult.transactionId;
          await db.updateOrderStatus(orderId, "AUTHORIZED", { paymentGatewayTxId: paymentTxId });
        } else {
          await db.updateOrderStatus(orderId, "AUTHORIZED");
        }

        // Step 3: Submit to IIKO
        const iikoRequest: adapters.IIKOOrderRequest = {
          orderId,
          prefixId: input.prefixId,
          dailySequenceId,
          items: await Promise.all(
            orderItemsData.map(async (item) => {
              const product = await db.getProductById(item.productId);
              return {
                productName: product?.names.en || "Unknown",
                quantity: item.quantity,
                price: parseFloat(item.unitPrice),
                specifications: item.selectedSpecs,
              };
            })
          ),
          totalAmount,
          deliveryMethod: input.deliveryMethod,
        };

        const iikoResult = await adapters.submitOrderToIIKO(iikoRequest);

        // Step 4: Capture or Void based on IIKO result
        if (iikoResult.success) {
          if (paymentTxId) {
            await adapters.capturePayment(paymentTxId);
          }
          
          await db.updateOrderStatus(orderId, "CAPTURED", { iikoOrderId: iikoResult.iikoOrderId });
          
          // Create order items
          await db.createOrderItems(
            orderItemsData.map((item) => ({ ...item, orderId }))
          );
          
          // Deduct points if used
          if (pointsUsed > 0) {
            await db.updateUserPoints(ctx.user.id, -pointsUsed);
          }
          
          // Mark coupon as used
          if (input.couponId) {
            await db.useCoupon(ctx.user.id, input.couponId);
          }

          // Calculate actual paid amount (for tier upgrade and points earning)
          const actualPaidAmount = totalAmount; // Amount paid after all discounts

          // Update cumulative spent (for tier upgrade calculation)
          if (actualPaidAmount > 0) {
            await db.updateUserCumulativeSpent(ctx.user.id, actualPaidAmount);
            
            // Check and update tier if needed
            const updatedUser = await db.getUserById(ctx.user.id);
            if (updatedUser) {
              const newCumulativeSpent = parseFloat(updatedUser.cumulativeSpent.toString()) + actualPaidAmount;
              const newTier = pointsEngine.calculateUserTier(newCumulativeSpent);
              
              if (newTier !== updatedUser.tier) {
                await db.updateUserTier(ctx.user.id, newTier);
              }
            }
          }

          // Award points if order qualifies (exclusion rules apply)
          if (exclusionFlags.canEarnPoints && actualPaidAmount > 0) {
            // TODO: Get points earning ratio from app settings (default to 10)
            const pointsEarningRatio = 10; // 1 point per 10 rubles
            const pointsToEarn = pointsEngine.calculatePointsToEarn(
              actualPaidAmount,
              user.tier,
              pointsEarningRatio,
              !exclusionFlags.canEarnPoints
            );
            
            if (pointsToEarn > 0) {
              await db.updateUserPoints(ctx.user.id, pointsToEarn);
            }
          }
          
          // Clear cart
          await cart.clearCart(ctx.user.id);
          
          return {
            success: true,
            orderId,
            pickupCode: `${input.prefixId}${dailySequenceId}`,
          };
        } else {
          if (paymentTxId) {
            await adapters.voidPayment(paymentTxId);
          }
          
          await db.updateOrderStatus(orderId, "VOIDED");
          throw new Error(iikoResult.error || "Order submission to IIKO failed");
        }
      }),
    
    list: protectedProcedure.query(async ({ ctx }) => {
      return await db.getUserOrders(ctx.user.id);
    }),
    
    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ ctx, input }) => {
        const order = await db.getOrderById(input.id);
        if (!order || order.userId !== ctx.user.id) {
          throw new Error("Order not found");
        }
        
        const items = await db.getOrderItems(input.id);
        const enrichedItems = await Promise.all(
          items.map(async (item) => {
            const product = await db.getProductById(item.productId);
            const size = await db.getProductSizeById(item.sizeId);
            return { ...item, product, size };
          })
        );
        
        return { ...order, items: enrichedItems };
      }),
    
    updateStatus: protectedProcedure
      .input(z.object({
        id: z.number(),
        status: z.enum(["PENDING", "AUTHORIZED", "CAPTURED", "VOIDED", "FAILED"]),
      }))
      .mutation(async ({ ctx, input }) => {
        const order = await db.getOrderById(input.id);
        if (!order || order.userId !== ctx.user.id) {
          throw new Error("Order not found");
        }
        
        await db.updateOrderStatus(input.id, input.status);
        return { success: true };
      }),
  }),

  // ============= COUPON API =============
  coupons: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return await db.getUserCoupons(ctx.user.id);
    }),
  }),

  // ============= ADMIN API =============
  admin: router({    
    // Product management
    updateProduct: protectedProcedure
      .input(z.object({
        id: z.number(),
        names: z.object({
          zh: z.string(),
          en: z.string(),
          ru: z.string(),
        }),
        descriptions: z.object({
          zh: z.string(),
          en: z.string(),
          ru: z.string(),
        }),
        imageUrl: z.string().optional(),
        defaultTemperature: z.enum(["cold", "hot"]).optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") {
          throw new Error("Unauthorized: Admin access required");
        }
        
        await db.updateProduct(input.id, {
          names: input.names,
          descriptions: input.descriptions,
          imageUrl: input.imageUrl,
          defaultTemperature: input.defaultTemperature,
        });
        
        return { success: true };
      }),
    
    updateProductSize: protectedProcedure
      .input(z.object({
        id: z.number(),
        price: z.string(),
      }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") {
          throw new Error("Unauthorized: Admin access required");
        }
        
        await db.updateProductSize(input.id, { price: input.price });
        return { success: true };
      }),
    
    // Homepage promotional cards management
    createPromoCard: protectedProcedure
      .input(z.object({
        title: z.object({
          zh: z.string(),
          en: z.string(),
          ru: z.string(),
        }),
        imageUrl: z.string(),
        linkUrl: z.string(),
        displayOrder: z.number(),
      }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") {
          throw new Error("Unauthorized: Admin access required");
        }
        
        await db.createPromoCard(input);
        return { success: true };
      }),
    
    listPromoCards: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user.role !== "admin") {
        throw new Error("Unauthorized: Admin access required");
      }
      
      return await db.getPromoCards();
    }),
  }),

  // ============= APP SETTINGS API =============
  settings: router({
    getLanguage: publicProcedure.query(async () => {
      const lang = await db.getAppSetting("current_language");
      return lang || "en";
    }),
    
    setLanguage: publicProcedure
      .input(z.object({ language: z.enum(["zh", "en", "ru"]) }))
      .mutation(async ({ input }) => {
        await db.setAppSetting("current_language", input.language);
        return { success: true };
      }),
  }),

  // ============= USER API =============
  user: router({
    profile: protectedProcedure.query(async ({ ctx }) => {
      return ctx.user;
    }),
    
    addresses: protectedProcedure.query(async ({ ctx }) => {
      return await db.getUserAddresses(ctx.user.id);
    }),
    
    createAddress: protectedProcedure
      .input(z.object({
        recipientName: z.string(),
        label: z.string().optional(),
        fullAddress: z.string(),
        postalCode: z.string().optional(),
        phoneNumber: z.string(),
        isDefault: z.boolean().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const addressId = await db.createUserAddress({
          userId: ctx.user.id,
          ...input,
        });
        return { success: true, addressId };
      }),
    
    updateAddress: protectedProcedure
      .input(z.object({
        id: z.number(),
        recipientName: z.string().optional(),
        label: z.string().optional(),
        fullAddress: z.string().optional(),
        postalCode: z.string().optional(),
        phoneNumber: z.string().optional(),
        isDefault: z.boolean().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const { id, ...data } = input;
        await db.updateUserAddress(id, ctx.user.id, data);
        return { success: true };
      }),
    
    deleteAddress: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await db.deleteUserAddress(input.id, ctx.user.id);
        return { success: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;
