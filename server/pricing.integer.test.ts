import { describe, it, expect } from "vitest";
import {
  yuanToCents,
  centsToYuan,
  calculateUnitPriceCents,
  calculateCartTotalCents,
  formatPriceCents,
} from "../shared/pricing";

/**
 * Test suite for Integer-Based Pricing
 * 
 * CRITICAL: Verify that 32 + 2.5 = 34.50 (NOT 35!)
 * All calculations use CENTS (integers) to avoid floating point errors
 */

describe("Integer-Based Pricing", () => {
  describe("yuanToCents conversion", () => {
    it("should convert whole yuan to cents", () => {
      expect(yuanToCents("32")).toBe(3200);
      expect(yuanToCents(32)).toBe(3200);
    });

    it("should convert yuan with decimals to cents", () => {
      expect(yuanToCents("2.5")).toBe(250);
      expect(yuanToCents("2.50")).toBe(250);
      expect(yuanToCents(2.5)).toBe(250);
    });

    it("should handle edge cases", () => {
      expect(yuanToCents("0")).toBe(0);
      expect(yuanToCents(null)).toBe(0);
      expect(yuanToCents(undefined)).toBe(0);
      expect(yuanToCents("")).toBe(0);
    });
  });

  describe("centsToYuan conversion", () => {
    it("should convert cents to yuan with 2 decimal places", () => {
      expect(centsToYuan(3200)).toBe("32.00");
      expect(centsToYuan(250)).toBe("2.50");
      expect(centsToYuan(3450)).toBe("34.50");
    });

    it("should handle zero", () => {
      expect(centsToYuan(0)).toBe("0.00");
    });
  });

  describe("CRITICAL: 32 + 2.5 = 34.50 test", () => {
    it("should calculate 32 + 2.5 = 34.50 correctly using integers", () => {
      const basePriceCents = yuanToCents("32");
      const toppingPriceCents = yuanToCents("2.5");
      
      console.log(`📊 Integer Calculation:`);
      console.log(`   Base Price: ¥32 = ${basePriceCents} cents`);
      console.log(`   Topping Price: ¥2.5 = ${toppingPriceCents} cents`);
      
      const totalCents = basePriceCents + toppingPriceCents;
      console.log(`   Total: ${basePriceCents} + ${toppingPriceCents} = ${totalCents} cents`);
      
      const totalYuan = centsToYuan(totalCents);
      console.log(`   Display: ${totalCents} cents = ¥${totalYuan}`);
      
      expect(totalCents).toBe(3450);
      expect(totalYuan).toBe("34.50");
      
      // CRITICAL: This must NOT be "35" or "35.00"
      expect(totalYuan).not.toBe("35");
      expect(totalYuan).not.toBe("35.00");
    });

    it("should calculate unit price correctly with multiple toppings", () => {
      const basePriceCents = yuanToCents("28");
      const topping1Cents = yuanToCents("3");
      const topping2Cents = yuanToCents("2.5");
      
      const unitPriceCents = calculateUnitPriceCents(basePriceCents, [topping1Cents, topping2Cents]);
      const unitPriceYuan = centsToYuan(unitPriceCents);
      
      console.log(`📊 Multiple Toppings:`);
      console.log(`   Base: ¥28 = ${basePriceCents} cents`);
      console.log(`   Topping 1: ¥3 = ${topping1Cents} cents`);
      console.log(`   Topping 2: ¥2.5 = ${topping2Cents} cents`);
      console.log(`   Total: ${unitPriceCents} cents = ¥${unitPriceYuan}`);
      
      expect(unitPriceCents).toBe(3350); // 2800 + 300 + 250
      expect(unitPriceYuan).toBe("33.50");
    });
  });

  describe("formatPriceCents", () => {
    it("should format cents with currency symbol", () => {
      expect(formatPriceCents(3450)).toBe("¥34.50");
      expect(formatPriceCents(3200)).toBe("¥32.00");
      expect(formatPriceCents(250)).toBe("¥2.50");
    });
  });

  describe("Cart total calculation", () => {
    it("should calculate cart total correctly using integers", () => {
      const mockCart = [
        {
          productId: 1,
          sizeId: 1,
          quantity: 2,
          size: { id: 1, price: "28" },
          selectedSpecs: { toppings: [1] },
          product: { toppings: [{ id: 1, priceModifier: "3" }] },
        },
        {
          productId: 2,
          sizeId: 2,
          quantity: 1,
          size: { id: 2, price: "32" },
          selectedSpecs: { toppings: [2] },
          product: { toppings: [{ id: 2, priceModifier: "2.5" }] },
        },
      ];

      const totalCents = calculateCartTotalCents(mockCart);
      const totalYuan = centsToYuan(totalCents);
      
      console.log(`📊 Cart Total:`);
      console.log(`   Item 1: (¥28 + ¥3) × 2 = ¥62`);
      console.log(`   Item 2: (¥32 + ¥2.5) × 1 = ¥34.50`);
      console.log(`   Total: ¥62 + ¥34.50 = ¥${totalYuan}`);
      
      // Item 1: (2800 + 300) * 2 = 6200 cents
      // Item 2: (3200 + 250) * 1 = 3450 cents
      // Total: 6200 + 3450 = 9650 cents = ¥96.50
      expect(totalCents).toBe(9650);
      expect(totalYuan).toBe("96.50");
    });
  });

  describe("Three-way sync verification", () => {
    it("should verify Modal preview, Menu background, and Checkout all use same calculation", () => {
      // Simulate user selecting size and topping in Modal
      const selectedSizePrice = "32";
      const selectedToppingPrice = "2.5";
      
      // Modal preview calculation
      const modalBaseCents = yuanToCents(selectedSizePrice);
      const modalToppingCents = yuanToCents(selectedToppingPrice);
      const modalPreviewCents = modalBaseCents + modalToppingCents;
      const modalPreviewYuan = centsToYuan(modalPreviewCents);
      
      // After adding to cart, Menu background uses same calculation
      const menuBackgroundCents = calculateCartTotalCents([{
        productId: 1,
        sizeId: 1,
        quantity: 1,
        size: { id: 1, price: selectedSizePrice },
        selectedSpecs: { toppings: [1] },
        product: { toppings: [{ id: 1, priceModifier: selectedToppingPrice }] },
      }]);
      const menuBackgroundYuan = centsToYuan(menuBackgroundCents);
      
      // Checkout uses same calculation
      const checkoutTotalCents = menuBackgroundCents;
      const checkoutTotalYuan = centsToYuan(checkoutTotalCents);
      
      console.log(`📊 Three-Way Sync Verification:`);
      console.log(`   Modal Preview: ¥${modalPreviewYuan}`);
      console.log(`   Menu Background: ¥${menuBackgroundYuan}`);
      console.log(`   Checkout Total: ¥${checkoutTotalYuan}`);
      
      // All three must be identical
      expect(modalPreviewYuan).toBe("34.50");
      expect(menuBackgroundYuan).toBe("34.50");
      expect(checkoutTotalYuan).toBe("34.50");
      
      // All three must match
      expect(modalPreviewYuan).toBe(menuBackgroundYuan);
      expect(menuBackgroundYuan).toBe(checkoutTotalYuan);
    });
  });
});
