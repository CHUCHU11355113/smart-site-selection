import { describe, it, expect } from "vitest";
import { yuanToCents, centsToYuan } from "../shared/pricing";

describe("Points Deduction Fix", () => {
  it("should calculate subtotal correctly: ¥32.50 + ¥41.00 = ¥73.50", () => {
    const item1 = 32.5; // 抹茶拿铁
    const item2 = 41.0; // 黑糖波霸奶茶
    
    // Using integer calculation
    const item1Cents = yuanToCents(item1.toFixed(2));
    const item2Cents = yuanToCents(item2.toFixed(2));
    const subtotalCents = item1Cents + item2Cents;
    const subtotal = centsToYuan(subtotalCents);
    
    console.log(`\n📊 Subtotal Calculation:`);
    console.log(`   Item 1: ¥${item1.toFixed(2)} = ${item1Cents} cents`);
    console.log(`   Item 2: ¥${item2.toFixed(2)} = ${item2Cents} cents`);
    console.log(`   Subtotal: ${subtotalCents} cents = ¥${subtotal}`);
    
    expect(subtotal).toBe("73.50");
    expect(subtotal).not.toBe("74");
  });

  it("should apply 70% limit to points deduction", () => {
    const subtotal = 73.5;
    const deliveryFee = 0;
    const discount = 0;
    const pointsBalance = 5000;
    
    const afterDiscount = subtotal + deliveryFee - discount;
    const afterDiscountCents = yuanToCents(afterDiscount.toFixed(2));
    const maxDeductionCents = Math.floor(afterDiscountCents * 0.7); // 70% limit
    const pointsBalanceCents = yuanToCents(pointsBalance.toFixed(2));
    const deductionCents = Math.min(pointsBalanceCents, maxDeductionCents);
    const pointsDeduction = parseFloat(centsToYuan(deductionCents));
    
    console.log(`\n📊 Points Deduction with 70% Limit:`);
    console.log(`   Subtotal: ¥${subtotal.toFixed(2)}`);
    console.log(`   After Discount: ¥${afterDiscount.toFixed(2)} = ${afterDiscountCents} cents`);
    console.log(`   Max Deduction (70%): ${maxDeductionCents} cents = ¥${centsToYuan(maxDeductionCents)}`);
    console.log(`   Points Balance: ${pointsBalance} = ${pointsBalanceCents} cents`);
    console.log(`   Actual Deduction: ${deductionCents} cents = ¥${pointsDeduction}`);
    
    expect(pointsDeduction).toBe(51.45); // 70% of 73.50
    expect(pointsDeduction).not.toBe(73); // Should NOT be full amount
  });

  it("should calculate final total correctly after points deduction", () => {
    const subtotal = 73.5;
    const deliveryFee = 0;
    const discount = 0;
    const pointsDeduction = 51.45; // 70% of 73.50
    
    const total = Math.max(0, subtotal + deliveryFee - discount - pointsDeduction);
    
    console.log(`\n📊 Final Total Calculation:`);
    console.log(`   Subtotal: ¥${subtotal.toFixed(2)}`);
    console.log(`   Delivery Fee: ¥${deliveryFee.toFixed(2)}`);
    console.log(`   Discount: -¥${discount.toFixed(2)}`);
    console.log(`   Points Deduction: -¥${pointsDeduction.toFixed(2)}`);
    console.log(`   Final Total: ¥${total.toFixed(2)}`);
    
    expect(total.toFixed(2)).toBe("22.05");
    expect(total).toBeGreaterThan(1); // Should NOT be ¥1 (from screenshot)
  });

  it("should handle edge case: points balance less than 70% limit", () => {
    const subtotal = 73.5;
    const pointsBalance = 30; // Less than 70% of 73.50
    
    const afterDiscountCents = yuanToCents(subtotal.toFixed(2));
    const maxDeductionCents = Math.floor(afterDiscountCents * 0.7);
    const pointsBalanceCents = yuanToCents(pointsBalance.toFixed(2));
    const deductionCents = Math.min(pointsBalanceCents, maxDeductionCents);
    const pointsDeduction = parseFloat(centsToYuan(deductionCents));
    
    console.log(`\n📊 Edge Case: Low Points Balance:`);
    console.log(`   Subtotal: ¥${subtotal.toFixed(2)}`);
    console.log(`   Max Deduction (70%): ${maxDeductionCents} cents = ¥${centsToYuan(maxDeductionCents)}`);
    console.log(`   Points Balance: ${pointsBalance} = ${pointsBalanceCents} cents`);
    console.log(`   Actual Deduction: ${deductionCents} cents = ¥${pointsDeduction}`);
    
    expect(pointsDeduction).toBe(30); // Limited by points balance
    expect(pointsDeduction).not.toBe(51.45); // NOT limited by 70%
  });

  it("should prevent negative total", () => {
    const subtotal = 10;
    const pointsBalance = 100; // More than 70% of 10
    
    const afterDiscountCents = yuanToCents(subtotal.toFixed(2));
    const maxDeductionCents = Math.floor(afterDiscountCents * 0.7);
    const pointsBalanceCents = yuanToCents(pointsBalance.toFixed(2));
    const deductionCents = Math.min(pointsBalanceCents, maxDeductionCents);
    const pointsDeduction = parseFloat(centsToYuan(deductionCents));
    
    const total = Math.max(0, subtotal - pointsDeduction);
    
    console.log(`\n📊 Prevent Negative Total:`);
    console.log(`   Subtotal: ¥${subtotal.toFixed(2)}`);
    console.log(`   Points Deduction: -¥${pointsDeduction.toFixed(2)}`);
    console.log(`   Final Total: ¥${total.toFixed(2)}`);
    
    expect(total).toBeGreaterThanOrEqual(0);
    expect(pointsDeduction).toBe(7); // 70% of 10
  });
});
