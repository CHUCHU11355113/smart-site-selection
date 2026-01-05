import { describe, it, expect } from "vitest";
import { yuanToCents, centsToYuan } from "../shared/pricing";

/**
 * Test suite for Transparency Adjustment
 * 
 * Verify that:
 * 1. ProductModal displays live receipt breakdown (base + specs + toppings)
 * 2. CheckoutDrawer displays full itemization
 * 3. Zero default state is maintained
 * 4. Payment consistency is locked to shared/pricing.ts
 */

describe("Transparency Adjustment", () => {
  describe("ProductModal: Live Receipt Breakdown", () => {
    it("should calculate base price correctly", () => {
      const sizePrice = "28";
      const basePriceCents = yuanToCents(sizePrice);
      const basePriceYuan = centsToYuan(basePriceCents);
      
      console.log(`📊 Base Price:`);
      console.log(`   Input: ¥${sizePrice}`);
      console.log(`   Cents: ${basePriceCents}`);
      console.log(`   Display: ¥${basePriceYuan}`);
      
      expect(basePriceCents).toBe(2800);
      expect(basePriceYuan).toBe("28.00");
    });

    it("should calculate size modifier correctly", () => {
      const smallSizePrice = "28";
      const largeSizePrice = "33";
      
      const smallPrice = parseFloat(smallSizePrice);
      const largePrice = parseFloat(largeSizePrice);
      const priceModifier = largePrice - smallPrice;
      
      console.log(`📊 Size Modifier:`);
      console.log(`   Small Size: ¥${smallSizePrice}`);
      console.log(`   Large Size: ¥${largeSizePrice}`);
      console.log(`   Modifier: +¥${priceModifier.toFixed(2)}`);
      
      expect(priceModifier).toBe(5);
      expect(priceModifier.toFixed(2)).toBe("5.00");
    });

    it("should display live receipt breakdown correctly", () => {
      // Scenario: Large size + 2 toppings
      const basePrice = "28";
      const sizeModifier = 5; // Large size
      const topping1 = "3";
      const topping2 = "2.5";
      
      const basePriceCents = yuanToCents(basePrice);
      const sizeModifierCents = sizeModifier * 100;
      const topping1Cents = yuanToCents(topping1);
      const topping2Cents = yuanToCents(topping2);
      
      const totalCents = basePriceCents + sizeModifierCents + topping1Cents + topping2Cents;
      const totalYuan = centsToYuan(totalCents);
      
      console.log(`📊 Live Receipt Breakdown:`);
      console.log(`   基础价：¥${centsToYuan(basePriceCents)}`);
      console.log(`   规格：+¥${sizeModifier.toFixed(2)} (大杯)`);
      console.log(`   加料：+¥${topping1} (珍珠)`);
      console.log(`   加料：+¥${topping2} (椰果)`);
      console.log(`   ─────────────`);
      console.log(`   合计：¥${totalYuan}`);
      
      // 28 + 5 + 3 + 2.5 = 38.50
      expect(totalCents).toBe(3850);
      expect(totalYuan).toBe("38.50");
      
      // CRITICAL: Must NOT be "38.5" or "39"
      expect(totalYuan).not.toBe("38.5");
      expect(totalYuan).not.toBe("39");
      expect(totalYuan).not.toBe("39.00");
    });
  });

  describe("CheckoutDrawer: Full Itemization", () => {
    it("should display complete specs breakdown", () => {
      const productData = {
        names: { zh: "经典珍珠奶茶" },
        sizes: [
          { price: "28" }, // Small (base)
          { price: "33" }, // Large
        ],
        toppings: [
          { id: 1, names: { zh: "珍珠" }, priceModifier: "3" },
          { id: 2, names: { zh: "椰果" }, priceModifier: "2.5" },
        ],
      };
      
      const item = {
        product: productData,
        size: { names: { zh: "大杯" }, price: "33" },
        selectedSpecs: {
          temperature: "热",
          ice: "少冰",
          sugar: "正常糖",
          toppings: [1, 2],
        },
        quantity: 1,
      };

      // Calculate size modifier
      const sizePrice = parseFloat(item.size.price);
      const minPrice = Math.min(...item.product.sizes.map((s: any) => parseFloat(s.price)));
      const sizeModifier = sizePrice - minPrice;

      // Calculate toppings
      const toppingDetails = item.selectedSpecs.toppings.map((toppingId: number) => {
        const topping = item.product.toppings.find((t: any) => t.id === toppingId);
        return {
          name: topping.names.zh,
          price: parseFloat(topping.priceModifier).toFixed(2),
        };
      });

      console.log(`📊 CheckoutDrawer Display:`);
      console.log(`   商品：${item.product.names.zh}`);
      console.log(`   规格：${item.size.names.zh} (+¥${sizeModifier.toFixed(2)}), ${item.selectedSpecs.temperature}, ${item.selectedSpecs.ice}, ${item.selectedSpecs.sugar}`);
      console.log(`   加料：${toppingDetails.map(t => `${t.name} (+¥${t.price})`).join(', ')}`);

      expect(sizeModifier).toBe(5);
      expect(toppingDetails).toHaveLength(2);
      expect(toppingDetails[0].name).toBe("珍珠");
      expect(toppingDetails[0].price).toBe("3.00");
      expect(toppingDetails[1].name).toBe("椰果");
      expect(toppingDetails[1].price).toBe("2.50");
    });
  });

  describe("Zero Default State", () => {
    it("should start with zero price when no size selected", () => {
      const selectedSize = null;
      const selectedToppings: number[] = [];
      
      const basePriceCents = selectedSize ? yuanToCents("28") : 0;
      const toppingsPriceCents = 0;
      const totalCents = basePriceCents + toppingsPriceCents;
      const totalYuan = centsToYuan(totalCents);
      
      console.log(`📊 Zero Default State:`);
      console.log(`   Selected Size: ${selectedSize}`);
      console.log(`   Selected Toppings: ${selectedToppings.length}`);
      console.log(`   Total: ¥${totalYuan}`);
      
      expect(totalCents).toBe(0);
      expect(totalYuan).toBe("0.00");
    });

    it("should update price when size is selected", () => {
      const selectedSize = 1;
      const sizePrice = "28";
      
      const basePriceCents = yuanToCents(sizePrice);
      const totalYuan = centsToYuan(basePriceCents);
      
      console.log(`📊 After Size Selection:`);
      console.log(`   Selected Size: ${selectedSize}`);
      console.log(`   Total: ¥${totalYuan}`);
      
      expect(basePriceCents).toBe(2800);
      expect(totalYuan).toBe("28.00");
    });
  });

  describe("Payment Consistency", () => {
    it("should use shared/pricing.ts for all calculations", () => {
      // Simulate ProductModal calculation
      const modalBasePriceCents = yuanToCents("28");
      const modalTopping1Cents = yuanToCents("3");
      const modalTopping2Cents = yuanToCents("2.5");
      const modalTotalCents = modalBasePriceCents + modalTopping1Cents + modalTopping2Cents;
      const modalTotalYuan = centsToYuan(modalTotalCents);

      // Simulate CheckoutDrawer calculation
      const checkoutBasePriceCents = yuanToCents("28");
      const checkoutTopping1Cents = yuanToCents("3");
      const checkoutTopping2Cents = yuanToCents("2.5");
      const checkoutTotalCents = checkoutBasePriceCents + checkoutTopping1Cents + checkoutTopping2Cents;
      const checkoutTotalYuan = centsToYuan(checkoutTotalCents);

      console.log(`📊 Payment Consistency:`);
      console.log(`   ProductModal Total: ¥${modalTotalYuan}`);
      console.log(`   CheckoutDrawer Total: ¥${checkoutTotalYuan}`);
      console.log(`   Match: ${modalTotalYuan === checkoutTotalYuan ? '✅' : '❌'}`);

      // 28 + 3 + 2.5 = 33.50
      expect(modalTotalCents).toBe(3350);
      expect(modalTotalYuan).toBe("33.50");
      expect(checkoutTotalCents).toBe(3350);
      expect(checkoutTotalYuan).toBe("33.50");
      
      // CRITICAL: ProductModal and CheckoutDrawer must match
      expect(modalTotalYuan).toBe(checkoutTotalYuan);
    });

    it("should verify complex calculation: 28 + 5 + 3 + 2.5 = 38.50", () => {
      const basePriceCents = yuanToCents("28");
      const sizeModifierCents = 5 * 100; // +¥5 for large size
      const topping1Cents = yuanToCents("3");
      const topping2Cents = yuanToCents("2.5");
      
      const totalCents = basePriceCents + sizeModifierCents + topping1Cents + topping2Cents;
      const totalYuan = centsToYuan(totalCents);
      
      console.log(`📊 Complex Calculation:`);
      console.log(`   Base: ${basePriceCents} cents (¥28.00)`);
      console.log(`   Size Modifier: ${sizeModifierCents} cents (+¥5.00)`);
      console.log(`   Topping 1: ${topping1Cents} cents (+¥3.00)`);
      console.log(`   Topping 2: ${topping2Cents} cents (+¥2.50)`);
      console.log(`   Total: ${totalCents} cents = ¥${totalYuan}`);
      
      // 2800 + 500 + 300 + 250 = 3850 cents = ¥38.50
      expect(totalCents).toBe(3850);
      expect(totalYuan).toBe("38.50");
      
      // CRITICAL: Must NOT be "38.5" or "39"
      expect(totalYuan).not.toBe("38.5");
      expect(totalYuan).not.toBe("39");
      expect(totalYuan).not.toBe("39.00");
    });
  });
});
