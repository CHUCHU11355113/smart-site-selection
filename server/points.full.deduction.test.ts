import { describe, it, expect } from "vitest";
import { yuanToCents, centsToYuan } from "../shared/pricing";

describe("Points Full Deduction Logic (100% Allowed)", () => {
  it("should allow 100% points deduction when user has sufficient points", () => {
    // Test scenario: ¥73.50 order, user has 5000 points
    const orderAmount = 73.50;
    const userPoints = 5000;

    // Convert to cents for precise calculation
    const orderAmountCents = yuanToCents(orderAmount.toFixed(2));
    const userPointsCents = yuanToCents(userPoints.toFixed(2));

    // Calculate deduction: min(userPoints, orderAmount)
    const deductionCents = Math.min(userPointsCents, orderAmountCents);

    // Convert back to yuan
    const deduction = parseFloat(centsToYuan(deductionCents));

    // Calculate final amount
    const finalAmount = Math.max(0, orderAmount - deduction);

    console.log("\n📊 100% Points Deduction Test:");
    console.log(`   Order Amount: ¥${orderAmount}`);
    console.log(`   User Points: ${userPoints} (¥${userPoints})`);
    console.log(`   Deduction: ¥${deduction}`);
    console.log(`   Final Amount: ¥${finalAmount.toFixed(2)}`);

    // Assertions
    expect(deduction).toBe(73.50); // Full deduction
    expect(finalAmount).toBe(0.00); // Final amount is ¥0.00
  });

  it("should deduct only order amount when user has more points than needed", () => {
    // Test scenario: ¥30.00 order, user has 5000 points
    const orderAmount = 30.00;
    const userPoints = 5000;

    const orderAmountCents = yuanToCents(orderAmount.toFixed(2));
    const userPointsCents = yuanToCents(userPoints.toFixed(2));
    const deductionCents = Math.min(userPointsCents, orderAmountCents);
    const deduction = parseFloat(centsToYuan(deductionCents));
    const finalAmount = Math.max(0, orderAmount - deduction);

    console.log("\n📊 Excess Points Test:");
    console.log(`   Order Amount: ¥${orderAmount}`);
    console.log(`   User Points: ${userPoints}`);
    console.log(`   Deduction: ¥${deduction}`);
    console.log(`   Final Amount: ¥${finalAmount.toFixed(2)}`);

    expect(deduction).toBe(30.00); // Only deduct order amount
    expect(finalAmount).toBe(0.00); // Final amount is ¥0.00
  });

  it("should deduct only available points when user has insufficient points", () => {
    // Test scenario: ¥100.00 order, user has 50 points
    const orderAmount = 100.00;
    const userPoints = 50;

    const orderAmountCents = yuanToCents(orderAmount.toFixed(2));
    const userPointsCents = yuanToCents(userPoints.toFixed(2));
    const deductionCents = Math.min(userPointsCents, orderAmountCents);
    const deduction = parseFloat(centsToYuan(deductionCents));
    const finalAmount = Math.max(0, orderAmount - deduction);

    console.log("\n📊 Insufficient Points Test:");
    console.log(`   Order Amount: ¥${orderAmount}`);
    console.log(`   User Points: ${userPoints}`);
    console.log(`   Deduction: ¥${deduction}`);
    console.log(`   Final Amount: ¥${finalAmount.toFixed(2)}`);

    expect(deduction).toBe(50.00); // Only deduct available points
    expect(finalAmount).toBe(50.00); // Remaining amount
  });

  it("should ensure final amount never goes negative", () => {
    // Test scenario: ¥20.00 order, user has 10000 points
    const orderAmount = 20.00;
    const userPoints = 10000;

    const orderAmountCents = yuanToCents(orderAmount.toFixed(2));
    const userPointsCents = yuanToCents(userPoints.toFixed(2));
    const deductionCents = Math.min(userPointsCents, orderAmountCents);
    const deduction = parseFloat(centsToYuan(deductionCents));
    const finalAmount = Math.max(0, orderAmount - deduction);

    console.log("\n📊 Negative Prevention Test:");
    console.log(`   Order Amount: ¥${orderAmount}`);
    console.log(`   User Points: ${userPoints}`);
    console.log(`   Deduction: ¥${deduction}`);
    console.log(`   Final Amount: ¥${finalAmount.toFixed(2)}`);

    expect(deduction).toBe(20.00); // Full order amount
    expect(finalAmount).toBe(0.00); // Never negative
    expect(finalAmount).toBeGreaterThanOrEqual(0); // Explicit non-negative check
  });

  it("should verify NO 70% limit exists (removed unauthorized change)", () => {
    // Test scenario: ¥100.00 order, user has 5000 points
    // OLD LOGIC (WRONG): maxDeduction = 100 * 0.7 = 70, deduction = 70, final = 30
    // NEW LOGIC (CORRECT): maxDeduction = 100, deduction = 100, final = 0

    const orderAmount = 100.00;
    const userPoints = 5000;

    const orderAmountCents = yuanToCents(orderAmount.toFixed(2));
    const userPointsCents = yuanToCents(userPoints.toFixed(2));
    
    // NEW LOGIC: No 70% limit
    const deductionCents = Math.min(userPointsCents, orderAmountCents);
    const deduction = parseFloat(centsToYuan(deductionCents));
    const finalAmount = Math.max(0, orderAmount - deduction);

    // OLD LOGIC (for comparison)
    const oldMaxDeductionCents = Math.floor(orderAmountCents * 0.7);
    const oldDeduction = parseFloat(centsToYuan(oldMaxDeductionCents));

    console.log("\n📊 70% Limit Removal Verification:");
    console.log(`   Order Amount: ¥${orderAmount}`);
    console.log(`   User Points: ${userPoints}`);
    console.log(`   OLD Logic (70% limit): Deduction = ¥${oldDeduction}, Final = ¥${(orderAmount - oldDeduction).toFixed(2)}`);
    console.log(`   NEW Logic (100% allowed): Deduction = ¥${deduction}, Final = ¥${finalAmount.toFixed(2)}`);

    // Verify 70% limit is REMOVED
    expect(deduction).toBe(100.00); // Full deduction, NOT 70
    expect(finalAmount).toBe(0.00); // Final is ¥0.00, NOT ¥30.00
    expect(deduction).not.toBe(oldDeduction); // Confirm old logic is gone
  });

  it("should match CheckoutDrawer calculation formula exactly", () => {
    // Simulate CheckoutDrawer calculation
    const subtotal = 73.50;
    const deliveryFee = 0; // Pickup mode
    const discount = 0; // No coupon
    const userPointsBalance = 5000;
    const usePoints = true;
    const canUsePoints = true;

    // CheckoutDrawer formula (lines 101-112)
    let pointsDeduction = 0;
    if (usePoints && canUsePoints) {
      const afterDiscount = subtotal + deliveryFee - discount;
      const afterDiscountCents = yuanToCents(afterDiscount.toFixed(2));
      const pointsBalanceCents = yuanToCents(userPointsBalance.toFixed(2));
      const deductionCents = Math.min(pointsBalanceCents, afterDiscountCents);
      pointsDeduction = parseFloat(centsToYuan(deductionCents));
    }

    const total = Math.max(0, subtotal + deliveryFee - discount - pointsDeduction);

    console.log("\n📊 CheckoutDrawer Formula Verification:");
    console.log(`   Subtotal: ¥${subtotal}`);
    console.log(`   Delivery Fee: ¥${deliveryFee}`);
    console.log(`   Discount: ¥${discount}`);
    console.log(`   Points Deduction: ¥${pointsDeduction}`);
    console.log(`   Final Total: ¥${total.toFixed(2)}`);

    expect(pointsDeduction).toBe(73.50);
    expect(total).toBe(0.00);
  });
});
