import { eq, and, desc, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  InsertUser,
  users,
  categories,
  products,
  productSizes,
  specificationGroups,
  specificationOptions,
  productSpecifications,
  orders,
  orderItems,
  coupons,
  userCoupons,
  appSettings,
  userAddresses,
  type Category,
  type Product,
  type ProductSize,
  type SpecificationGroup,
  type SpecificationOption,
  type Order,
  type OrderItem,
  type Coupon,
  type UserCoupon,
  type AppSetting,
  type UserAddress,
} from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

// ============= USER MANAGEMENT =============

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = "admin";
      updateSet.role = "admin";
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function getUserById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updateUserPoints(userId: number, pointsDelta: number) {
  const db = await getDb();
  if (!db) return;

  await db
    .update(users)
    .set({ pointsBalance: sql`${users.pointsBalance} + ${pointsDelta}` })
    .where(eq(users.id, userId));
}

export async function updateUserCumulativeSpent(userId: number, amount: number) {
  const db = await getDb();
  if (!db) return;

  await db
    .update(users)
    .set({ cumulativeSpent: sql`${users.cumulativeSpent} + ${amount}` })
    .where(eq(users.id, userId));
}

export async function updateUserTier(userId: number, tier: "bronze" | "silver" | "gold" | "platinum") {
  const db = await getDb();
  if (!db) return;

  await db
    .update(users)
    .set({ tier })
    .where(eq(users.id, userId));
}

// ============= CATEGORY MANAGEMENT =============

export async function getAllCategories(): Promise<Category[]> {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(categories).orderBy(categories.displayOrder);
}

export async function getCategoryById(id: number): Promise<Category | undefined> {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(categories).where(eq(categories.id, id)).limit(1);
  return result[0];
}

// ============= PRODUCT MANAGEMENT =============

export async function getAllProducts(): Promise<Product[]> {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(products).orderBy(products.displayOrder);
}

export async function getProductsByCategory(categoryId: number): Promise<Product[]> {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(products)
    .where(eq(products.categoryId, categoryId))
    .orderBy(products.displayOrder);
}

export async function getProductById(id: number): Promise<Product | undefined> {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(products).where(eq(products.id, id)).limit(1);
  return result[0];
}

// ============= PRODUCT SIZE MANAGEMENT =============

export async function getProductSizes(productId: number): Promise<ProductSize[]> {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(productSizes)
    .where(eq(productSizes.productId, productId))
    .orderBy(productSizes.displayOrder);
}

export async function getProductSizeById(id: number): Promise<ProductSize | undefined> {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(productSizes).where(eq(productSizes.id, id)).limit(1);
  return result[0];
}

// ============= SPECIFICATION MANAGEMENT =============

export async function getAllSpecificationGroups(): Promise<SpecificationGroup[]> {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(specificationGroups).orderBy(specificationGroups.displayOrder);
}

export async function getSpecificationOptions(groupId: number): Promise<SpecificationOption[]> {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(specificationOptions)
    .where(eq(specificationOptions.groupId, groupId))
    .orderBy(specificationOptions.displayOrder);
}

export async function getProductSpecifications(productId: number) {
  const db = await getDb();
  if (!db) return [];

  const specs = await db
    .select()
    .from(productSpecifications)
    .where(eq(productSpecifications.productId, productId));

  const groupIds = specs.map((s) => s.specGroupId);
  if (groupIds.length === 0) return [];

  const groups = await db
    .select()
    .from(specificationGroups)
    .where(sql`${specificationGroups.id} IN (${sql.join(groupIds.map((id) => sql`${id}`), sql`, `)})`);

  const options = await db
    .select()
    .from(specificationOptions)
    .where(sql`${specificationOptions.groupId} IN (${sql.join(groupIds.map((id) => sql`${id}`), sql`, `)})`);

  return groups.map((group) => ({
    ...group,
    options: options.filter((opt) => opt.groupId === group.id),
  }));
}

export async function getProductToppings(productId: number): Promise<SpecificationOption[]> {
  const db = await getDb();
  if (!db) return [];

  // Get the toppings specification group for this product
  const specs = await db
    .select()
    .from(productSpecifications)
    .where(eq(productSpecifications.productId, productId));

  const groupIds = specs.map((s) => s.specGroupId);
  if (groupIds.length === 0) return [];

  // Find the toppings group by checking names field
  const groups = await db
    .select()
    .from(specificationGroups)
    .where(sql`${specificationGroups.id} IN (${sql.join(groupIds.map((id) => sql`${id}`), sql`, `)})`);

  // Find toppings group by checking if names contain "小料" or "Toppings"
  const toppingsGroup = groups.find((g) => {
    const names = g.names as { zh: string; en: string; ru: string };
    return names.zh === '小料' || names.en === 'Toppings' || g.selectionType === 'multiple';
  });
  if (!toppingsGroup) return [];

  // Get all topping options for this group
  const options = await db
    .select()
    .from(specificationOptions)
    .where(eq(specificationOptions.groupId, toppingsGroup.id))
    .orderBy(specificationOptions.displayOrder);

  return options;
}

// ============= ORDER MANAGEMENT =============

export async function createOrder(orderData: {
  userId: number;
  prefixId: string;
  dailySequenceId: string;
  pickupCode: string;
  totalAmount: string;
  discountAmount?: string;
  deliveryFee?: string;
  pointsUsed?: number;
  couponId?: number;
  deliveryMethod: "pickup" | "delivery";
  deliveryAddressId?: number;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(orders).values({
    ...orderData,
    status: "PENDING",
  });

  return result[0].insertId;
}

export async function updateOrderStatus(
  orderId: number,
  status: "PENDING" | "AUTHORIZED" | "CAPTURED" | "VOIDED" | "FAILED",
  updates?: {
    paymentGatewayTxId?: string;
    iikoOrderId?: string;
  }
) {
  const db = await getDb();
  if (!db) return;

  await db
    .update(orders)
    .set({
      status,
      ...updates,
      updatedAt: new Date(),
    })
    .where(eq(orders.id, orderId));
}

export async function getOrderById(orderId: number): Promise<Order | undefined> {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(orders).where(eq(orders.id, orderId)).limit(1);
  return result[0];
}

export async function getUserOrders(userId: number): Promise<Order[]> {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(orders).where(eq(orders.userId, userId)).orderBy(desc(orders.createdAt));
}

export async function getOrderItems(orderId: number): Promise<OrderItem[]> {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(orderItems).where(eq(orderItems.orderId, orderId));
}

export async function createOrderItems(items: Array<{
  orderId: number;
  productId: number;
  sizeId: number;
  quantity: number;
  unitPrice: string;
  selectedSpecs: Record<string, any>;
}>) {
  const db = await getDb();
  if (!db) return;

  await db.insert(orderItems).values(items);
}

export async function getDailyOrderSequence(prefixId: string): Promise<number> {
  const db = await getDb();
  if (!db) return 1;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const result = await db
    .select({ count: sql<number>`COUNT(*)` })
    .from(orders)
    .where(and(eq(orders.prefixId, prefixId), sql`DATE(${orders.createdAt}) = DATE(${today})`));

  return (result[0]?.count || 0) + 1;
}

// ============= COUPON MANAGEMENT =============

export async function getUserCoupons(userId: number): Promise<Array<Coupon & { isUsed: boolean }>> {
  const db = await getDb();
  if (!db) return [];

  const result = await db
    .select({
      id: coupons.id,
      code: coupons.code,
      type: coupons.type,
      value: coupons.value,
      minOrderAmount: coupons.minOrderAmount,
      expiresAt: coupons.expiresAt,
      createdAt: coupons.createdAt,
      isUsed: userCoupons.isUsed,
    })
    .from(userCoupons)
    .innerJoin(coupons, eq(userCoupons.couponId, coupons.id))
    .where(and(eq(userCoupons.userId, userId), eq(userCoupons.isUsed, false)));

  return result;
}

export async function useCoupon(userId: number, couponId: number) {
  const db = await getDb();
  if (!db) return;

  await db
    .update(userCoupons)
    .set({ isUsed: true, usedAt: new Date() })
    .where(and(eq(userCoupons.userId, userId), eq(userCoupons.couponId, couponId)));
}

// ============= APP SETTINGS =============

export async function getAppSetting(key: string): Promise<string | undefined> {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(appSettings).where(eq(appSettings.key, key)).limit(1);
  return result[0]?.value;
}

export async function setAppSetting(key: string, value: string) {
  const db = await getDb();
  if (!db) return;

  await db
    .insert(appSettings)
    .values({ key, value })
    .onDuplicateKeyUpdate({ set: { value, updatedAt: new Date() } });
}

// ============= USER ADDRESSES =============

export async function getUserAddresses(userId: number): Promise<UserAddress[]> {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(userAddresses).where(eq(userAddresses.userId, userId));
}

export async function createUserAddress(data: {
  userId: number;
  recipientName: string;
  label?: string;
  fullAddress: string;
  postalCode?: string;
  phoneNumber: string;
  isDefault?: boolean;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  // If this is set as default, unset all other defaults for this user
  if (data.isDefault) {
    await db
      .update(userAddresses)
      .set({ isDefault: false })
      .where(eq(userAddresses.userId, data.userId));
  }

  const result = await db.insert(userAddresses).values(data);
  return result[0].insertId;
}

export async function updateUserAddress(
  addressId: number,
  userId: number,
  data: {
    recipientName?: string;
    label?: string;
    fullAddress?: string;
    postalCode?: string;
    phoneNumber?: string;
    isDefault?: boolean;
  }
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  // If this is set as default, unset all other defaults for this user
  if (data.isDefault) {
    await db
      .update(userAddresses)
      .set({ isDefault: false })
      .where(eq(userAddresses.userId, userId));
  }

  await db
    .update(userAddresses)
    .set(data)
    .where(and(eq(userAddresses.id, addressId), eq(userAddresses.userId, userId)));
}

export async function deleteUserAddress(addressId: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db
    .delete(userAddresses)
    .where(and(eq(userAddresses.id, addressId), eq(userAddresses.userId, userId)));
}

export async function getUserAddressById(addressId: number): Promise<UserAddress | undefined> {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(userAddresses).where(eq(userAddresses.id, addressId));
  return result[0];
}


// ============= ADMIN MANAGEMENT =============

export async function updateProduct(
  productId: number,
  data: {
    names?: { zh: string; en: string; ru: string };
    descriptions?: { zh: string; en: string; ru: string };
    imageUrl?: string;
    defaultTemperature?: "cold" | "hot";
  }
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const updateData: any = {};
  if (data.names) updateData.names = JSON.stringify(data.names);
  if (data.descriptions) updateData.descriptions = JSON.stringify(data.descriptions);
  if (data.imageUrl) updateData.imageUrl = data.imageUrl;
  if (data.defaultTemperature) updateData.defaultTemperature = data.defaultTemperature;

  await db
    .update(products)
    .set(updateData)
    .where(eq(products.id, productId));
}

export async function updateProductSize(
  sizeId: number,
  data: { price: string }
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db
    .update(productSizes)
    .set({ price: data.price })
    .where(eq(productSizes.id, sizeId));
}

export async function createPromoCard(data: {
  title: { zh: string; en: string; ru: string };
  imageUrl: string;
  linkUrl: string;
  displayOrder: number;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  // Store promo cards in app_settings table
  const existingCards = await getAppSetting("promo_cards");
  const cards = existingCards ? JSON.parse(existingCards) : [];
  
  cards.push({
    id: Date.now(),
    ...data,
  });
  
  await setAppSetting("promo_cards", JSON.stringify(cards));
}

export async function getPromoCards() {
  const cardsJson = await getAppSetting("promo_cards");
  return cardsJson ? JSON.parse(cardsJson) : [];
}

export async function getSpecificationOptionById(optionId: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db
    .select()
    .from(specificationOptions)
    .where(eq(specificationOptions.id, optionId))
    .limit(1);
  
  return result.length > 0 ? result[0] : undefined;
}

export async function getProducts() {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(products);
}

export async function getSpecificationGroups() {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(specificationGroups);
}
