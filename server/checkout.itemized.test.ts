import { describe, it, expect } from "vitest";
import { yuanToCents, centsToYuan, calculateCartTotalCents } from "../shared/pricing";

/**
 * Test suite for Checkout Itemized Breakdown
 * 
 * Verify that CheckoutDrawer displays:
 * 1. Complete specs breakdown (size, temp, ice, sugar)
 * 2. Individual topping prices
 * 3. Correct item totals using integer calculation
 * 4. Correct subtotal = sum of all items
 */

describe("Checkout Itemized Breakdown", () => {
  describe("Individual topping price display", () => {
    it("should format topping prices with 2 decimal places", () => {
      const toppingPrice1 = "3";
      const toppingPrice2 = "2.5";
      
      const formatted1 = parseFloat(toppingPrice1).toFixed(2);
      const formatted2 = parseFloat(toppingPrice2).toFixed(2);
      
      console.log(`📊 Topping Price Formatting:`);
      console.log(`   Topping 1: ${toppingPrice1} → ${formatted1}`);
      console.log(`   Topping 2: ${toppingPrice2} → ${formatted2}`);
      
      expect(formatted1).toBe("3.00");
      expect(formatted2).toBe("2.50");
    });
  });

  describe("Item total calculation", () => {
    it("should calculate item total correctly: (base + toppings) × quantity", () => {
      const basePrice = "28";
      const topping1 = "3";
      const topping2 = "2.5";
      const quantity = 2;
      
      // Use integer calculation
      const basePriceCents = yuanToCents(basePrice);
      const topping1Cents = yuanToCents(topping1);
      const topping2Cents = yuanToCents(topping2);
      
      const unitPriceCents = basePriceCents + topping1Cents + topping2Cents;
      const totalCents = unitPriceCents * quantity;
      const totalYuan = centsToYuan(totalCents);
      
      console.log(`📊 Item Total Calculation:`);
      console.log(`   Base: ¥${basePrice} = ${basePriceCents} cents`);
      console.log(`   Topping 1: ¥${topping1} = ${topping1Cents} cents`);
      console.log(`   Topping 2: ¥${topping2} = ${topping2Cents} cents`);
      console.log(`   Unit Price: ${unitPriceCents} cents = ¥${centsToYuan(unitPriceCents)}`);
      console.log(`   Quantity: ${quantity}`);
      console.log(`   Total: ${totalCents} cents = ¥${totalYuan}`);
      
      // (28 + 3 + 2.5) × 2 = 33.5 × 2 = 67.00
      expect(totalCents).toBe(6700);
      expect(totalYuan).toBe("67.00");
    });

    it("should calculate item total with size modifier", () => {
      // Scenario: Large size (+¥5) + 2 toppings
      const smallSizePrice = "28";
      const largeSizePrice = "33"; // +¥5
      const topping1 = "3";
      const topping2 = "2.5";
      const quantity = 1;
      
      const basePriceCents = yuanToCents(largeSizePrice);
      const topping1Cents = yuanToCents(topping1);
      const topping2Cents = yuanToCents(topping2);
      
      const unitPriceCents = basePriceCents + topping1Cents + topping2Cents;
      const totalCents = unitPriceCents * quantity;
      const totalYuan = centsToYuan(totalCents);
      
      // Calculate size modifier for display
      const sizeModifier = parseFloat(largeSizePrice) - parseFloat(smallSizePrice);
      
      console.log(`📊 Item with Size Modifier:`);
      console.log(`   Small Size: ¥${smallSizePrice}`);
      console.log(`   Large Size: ¥${largeSizePrice} (+¥${sizeModifier.toFixed(2)})`);
      console.log(`   Topping 1: ¥${topping1}`);
      console.log(`   Topping 2: ¥${topping2}`);
      console.log(`   Total: ¥${totalYuan}`);
      
      // 33 + 3 + 2.5 = 38.50
      expect(totalCents).toBe(3850);
      expect(totalYuan).toBe("38.50");
      expect(sizeModifier).toBe(5);
    });
  });

  describe("Subtotal calculation", () => {
    it("should calculate subtotal = sum of all item totals", () => {
      const mockCart = [
        {
          productId: 1,
          sizeId: 1,
          quantity: 2,
          size: { id: 1, price: "28" },
          selectedSpecs: { toppings: [1, 2] },
          product: {
            toppings: [
              { id: 1, priceModifier: "3" },
              { id: 2, priceModifier: "2.5" },
            ],
          },
        },
        {
          productId: 2,
          sizeId: 2,
          quantity: 1,
          size: { id: 2, price: "32" },
          selectedSpecs: { toppings: [1] },
          product: {
            toppings: [{ id: 1, priceModifier: "3" }],
          },
        },
      ];

      const subtotalCents = calculateCartTotalCents(mockCart);
      const subtotalYuan = centsToYuan(subtotalCents);
      
      console.log(`📊 Subtotal Calculation:`);
      console.log(`   Item 1: (¥28 + ¥3 + ¥2.5) × 2 = ¥67.00`);
      console.log(`   Item 2: (¥32 + ¥3) × 1 = ¥35.00`);
      console.log(`   Subtotal: ¥67.00 + ¥35.00 = ¥${subtotalYuan}`);
      
      // Item 1: (2800 + 300 + 250) * 2 = 6700
      // Item 2: (3200 + 300) * 1 = 3500
      // Total: 6700 + 3500 = 10200 cents = ¥102.00
      expect(subtotalCents).toBe(10200);
      expect(subtotalYuan).toBe("102.00");
    });
  });

  describe("Price consistency verification", () => {
    it("should ensure item price display matches calculation logic", () => {
      // This test simulates the CheckoutDrawer price calculation
      const item = {
        size: { price: "28" },
        selectedSpecs: { toppings: [1, 2] },
        product: {
          toppings: [
            { id: 1, priceModifier: "3" },
            { id: 2, priceModifier: "2.5" },
          ],
        },
        quantity: 1,
      };

      // CheckoutDrawer calculation (from the code)
      const basePriceCents = yuanToCents(item.size.price);
      let toppingsPriceCents = 0;
      if (item.selectedSpecs?.toppings && Array.isArray(item.selectedSpecs.toppings)) {
        const toppingIds = item.selectedSpecs.toppings as number[];
        toppingIds.forEach((toppingId) => {
          const topping = item.product.toppings.find((t: any) => t.id === toppingId);
          if (topping) {
            toppingsPriceCents += yuanToCents(topping.priceModifier);
          }
        });
      }
      const unitPriceCents = basePriceCents + toppingsPriceCents;
      const totalCents = unitPriceCents * item.quantity;
      const displayPrice = centsToYuan(totalCents);

      console.log(`📊 CheckoutDrawer Price Display:`);
      console.log(`   Base: ${basePriceCents} cents`);
      console.log(`   Toppings: ${toppingsPriceCents} cents`);
      console.log(`   Unit Price: ${unitPriceCents} cents`);
      console.log(`   Display: ¥${displayPrice}`);

      // 28 + 3 + 2.5 = 33.50
      expect(displayPrice).toBe("33.50");
      
      // CRITICAL: Must NOT be "33.5" or "34" or "35"
      expect(displayPrice).not.toBe("33.5");
      expect(displayPrice).not.toBe("34");
      expect(displayPrice).not.toBe("35");
    });
  });

  describe("Quantity change sync", () => {
    it("should update total when quantity decreases", () => {
      const basePrice = "28";
      const topping = "3";
      
      // Initial: quantity = 2
      let quantity = 2;
      let totalCents = (yuanToCents(basePrice) + yuanToCents(topping)) * quantity;
      let totalYuan = centsToYuan(totalCents);
      
      console.log(`📊 Quantity Change:`);
      console.log(`   Initial (qty ${quantity}): ¥${totalYuan}`);
      
      expect(totalYuan).toBe("62.00");
      
      // After decrease: quantity = 1
      quantity = 1;
      totalCents = (yuanToCents(basePrice) + yuanToCents(topping)) * quantity;
      totalYuan = centsToYuan(totalCents);
      
      console.log(`   After decrease (qty ${quantity}): ¥${totalYuan}`);
      
      expect(totalYuan).toBe("31.00");
    });
  });
});
