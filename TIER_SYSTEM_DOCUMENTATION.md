# Tier System & Points Engine Documentation

## Overview

This document provides a comprehensive explanation of the **4-Level Membership Tier System** with dynamic points calculation, automatic tier upgrades, and points exclusion rules.

---

## 1. Tier Configuration

### Four Membership Levels

| Tier | Threshold (Cumulative Spent) | Cashback Rate | Badge Color |
|------|------------------------------|---------------|-------------|
| **Bronze** | ¥0 - ¥1,999 | 10% | Brown Gradient |
| **Silver** | ¥2,000 - ¥7,999 | 12% | Silver Gradient |
| **Gold** | ¥8,000 - ¥19,999 | 15% | Gold Gradient |
| **Platinum** | ¥20,000+ | 20% | Platinum Gradient |

### Configuration Location

- **Backend:** `server/pointsEngine.ts` - `TIER_CONFIGS` array
- **Database:** `users.tier` enum field, `users.cumulativeSpent` decimal field

---

## 2. Points Calculation Engine

### Core Principle

**1 Point = 1 Ruble** (constant exchange rate)

### Earning Formula

```
Points Earned = Actual Paid Amount × Tier Cashback Rate
```

**Example:**
- Bronze member pays ¥100 → Earns 10 points (100 × 10%)
- Platinum member pays ¥100 → Earns 20 points (100 × 20%)

### Redemption Formula

```
Final Amount = (Subtotal + Delivery Fee - Coupon Discount) - Points Used
```

**Points can be used 1:1 to offset the final payment amount.**

---

## 3. Points Exclusion Rules

### Orders That CANNOT Earn or Use Points

1. **Orders using coupons** (`couponId` is not null)
2. **Orders containing on-sale products** (`product.isOnSale = true`)
3. **Orders containing promotional products** (`product.isPromotional = true`)

### Implementation

**Backend Detection** (`server/pointsEngine.ts`):

```typescript
export function canEarnPoints(orderData: {
  couponId?: number;
  items: Array<{ product: { isOnSale?: boolean; isPromotional?: boolean } }>;
}): boolean {
  // Rule 1: No coupon used
  if (orderData.couponId) return false;

  // Rule 2 & 3: No sale or promotional products
  const hasSpecialProducts = orderData.items.some(
    (item) => item.product.isOnSale || item.product.isPromotional
  );
  if (hasSpecialProducts) return false;

  return true;
}
```

**Frontend Detection** (`client/src/pages/Checkout.tsx`):

```typescript
// Check if cart contains special products
const hasSpecialProducts = cart?.some((item) => {
  return item.product?.isOnSale || item.product?.isPromotional;
}) || false;

// Points restriction flag
const pointsRestricted = !!selectedCoupon || hasSpecialProducts;

// Disable points switch
<Switch
  checked={usePoints}
  onCheckedChange={setUsePoints}
  disabled={!canUsePoints || pointsRestricted}
/>
```

---

## 4. Automatic Tier Upgrade Logic

### Upgrade Trigger

Tier upgrades are triggered **automatically** when an order's payment status changes to `CAPTURED` (successful payment).

### Single Transaction Flow

**Location:** `server/routers.ts` - `orders.create` mutation

```typescript
orders: router({
  create: protectedProcedure
    .input(z.object({
      prefixId: z.string(),
      deliveryMethod: z.enum(["pickup", "delivery"]),
      couponId: z.number().optional(),
      usePoints: z.boolean().optional(),
      deliveryAddressId: z.number().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      // Step 1: Get cart items
      const cartItems = await cart.getCart(ctx.user.id);
      
      // Step 2: Calculate final amount
      const subtotal = calculateSubtotal(cartItems);
      const deliveryFee = input.deliveryMethod === "delivery" ? 10 : 0;
      let discount = 0;
      
      if (input.couponId) {
        const coupon = await getCouponById(input.couponId);
        discount = calculateDiscount(coupon, subtotal);
      }
      
      const afterDiscount = subtotal - discount;
      const withDelivery = afterDiscount + deliveryFee;
      
      // Step 3: Apply points redemption
      let pointsUsed = 0;
      if (input.usePoints && ctx.user.pointsBalance >= withDelivery) {
        pointsUsed = Math.ceil(withDelivery);
      }
      
      const finalAmount = withDelivery - pointsUsed;
      
      // Step 4: Check if order can earn points
      const canEarn = canEarnPoints({
        couponId: input.couponId,
        items: cartItems
      });
      
      // Step 5: Create order in database
      const order = await createOrder({
        userId: ctx.user.id,
        prefixId: input.prefixId,
        deliveryMethod: input.deliveryMethod,
        subtotal,
        deliveryFee,
        discount,
        pointsUsed,
        totalAmount: finalAmount,
        couponId: input.couponId,
        deliveryAddressId: input.deliveryAddressId,
        items: cartItems,
        paymentStatus: "PENDING"
      });
      
      // Step 6: Process payment (mock or real gateway)
      const paymentResult = await processPayment(finalAmount);
      
      if (paymentResult.success) {
        // Step 7: Update payment status to CAPTURED
        await updateOrderPaymentStatus(order.id, "CAPTURED");
        
        // Step 8: Deduct points if used
        if (pointsUsed > 0) {
          await deductUserPoints(ctx.user.id, pointsUsed);
        }
        
        // Step 9: Update cumulative spent (ONLY if can earn points)
        if (canEarn) {
          await addCumulativeSpent(ctx.user.id, finalAmount);
          
          // Step 10: Check and upgrade tier
          const newTier = calculateUserTier(
            parseFloat(ctx.user.cumulativeSpent) + finalAmount
          );
          
          if (newTier !== ctx.user.tier) {
            await updateUserTier(ctx.user.id, newTier);
          }
          
          // Step 11: Award points based on new tier
          const tierConfig = getTierConfig(newTier);
          const pointsEarned = Math.floor(finalAmount * tierConfig.multiplier);
          await addUserPoints(ctx.user.id, pointsEarned);
        }
        
        // Step 12: Clear cart
        await cart.clearCart(ctx.user.id);
        
        return { success: true, order };
      } else {
        // Payment failed - void/refund
        await updateOrderPaymentStatus(order.id, "FAILED");
        throw new Error("Payment failed");
      }
    }),
}),
```

### Key Points

1. **Cumulative Spent Update:** Only happens if `canEarnPoints()` returns `true`
2. **Tier Upgrade:** Happens **immediately** after cumulative spent update
3. **Points Award:** Uses the **new tier's multiplier** (not the old one)
4. **Atomic Transaction:** All database operations should be wrapped in a transaction to ensure consistency

---

## 5. Cross-Tier Upgrade Example

### Scenario: Bronze User Pays ¥20,000

**Initial State:**
- Tier: Bronze
- Cumulative Spent: ¥0
- Points Balance: 0

**Order Details:**
- Order Amount: ¥20,000
- No coupon used
- No sale/promotional products

**Transaction Steps:**

1. **Payment Captured:** ¥20,000 deducted from payment method
2. **Update Cumulative Spent:** ¥0 + ¥20,000 = ¥20,000
3. **Calculate New Tier:**
   ```typescript
   calculateUserTier(20000) // Returns "platinum"
   ```
4. **Upgrade Tier:** Bronze → **Platinum** (skips Silver and Gold)
5. **Award Points:**
   ```typescript
   pointsEarned = 20000 × 0.20 = 4000 points
   ```
6. **Final State:**
   - Tier: **Platinum**
   - Cumulative Spent: ¥20,000
   - Points Balance: **4,000**

### Database Operations (Pseudocode)

```sql
BEGIN TRANSACTION;

-- 1. Update order status
UPDATE orders SET payment_status = 'CAPTURED' WHERE id = ?;

-- 2. Update cumulative spent
UPDATE users SET cumulative_spent = cumulative_spent + 20000 WHERE id = ?;

-- 3. Upgrade tier
UPDATE users SET tier = 'platinum' WHERE id = ?;

-- 4. Award points
UPDATE users SET points_balance = points_balance + 4000 WHERE id = ?;

COMMIT;
```

---

## 6. Frontend UI Integration

### Profile Page

**Location:** `client/src/pages/Profile.tsx`

**Features:**
1. **Tier Badge:** Displays current tier with gradient background
2. **Progress Bar:** Shows progress towards next tier
3. **Spending Display:** Shows current cumulative spent vs. next tier threshold

**Visual Design:**
- Bronze: Brown gradient (`#CD7F32` → `#8B4513`)
- Silver: Silver gradient (`#C0C0C0` → `#A8A8A8`)
- Gold: Gold gradient (`#FFD700` → `#FFA500`)
- Platinum: Platinum gradient (`#E5E4E2` → `#BCC6CC`)

### Checkout Page

**Location:** `client/src/pages/Checkout.tsx`

**Features:**
1. **Points Restriction Warning:** Yellow alert box when points are restricted
2. **Expected Points Preview:** Green info box showing points to be earned
3. **Disabled Points Switch:** Grayed out when restrictions apply

**UI States:**

| Condition | UI Behavior |
|-----------|-------------|
| Normal order | Show "Expected points: X pts" in green box |
| Coupon used | Show "⚠️ Coupon used - no points" in yellow box |
| Sale product | Show "⚠️ Contains sale products - no points" in yellow box |
| Both | Show both warnings in yellow box |

---

## 7. Testing Scenarios

### Test 1: Normal Order with Points Earning

**Setup:**
- User: Bronze tier, ¥500 cumulative spent, 100 points
- Order: ¥150 (no coupon, no sale products)

**Expected Result:**
- Payment: ¥150
- Cumulative Spent: ¥500 + ¥150 = ¥650
- Tier: Bronze (no upgrade)
- Points Earned: ¥150 × 10% = 15 points
- Final Points Balance: 100 + 15 = **115 points**

### Test 2: Order with Coupon (No Points)

**Setup:**
- User: Silver tier, ¥3,000 cumulative spent, 200 points
- Order: ¥100 with ¥20 coupon

**Expected Result:**
- Payment: ¥80
- Cumulative Spent: **¥3,000** (no change)
- Tier: Silver (no change)
- Points Earned: **0 points** (coupon used)
- Final Points Balance: **200 points** (no change)

### Test 3: Cross-Tier Upgrade

**Setup:**
- User: Silver tier, ¥7,500 cumulative spent, 500 points
- Order: ¥1,000 (no coupon, no sale products)

**Expected Result:**
- Payment: ¥1,000
- Cumulative Spent: ¥7,500 + ¥1,000 = ¥8,500
- Tier: Silver → **Gold** (upgraded!)
- Points Earned: ¥1,000 × 15% = **150 points** (Gold rate)
- Final Points Balance: 500 + 150 = **650 points**

### Test 4: Points Redemption

**Setup:**
- User: Platinum tier, ¥25,000 cumulative spent, 5,000 points
- Order: ¥100 (use points to pay)

**Expected Result:**
- Payment: ¥0 (paid with points)
- Points Used: 100 points
- Cumulative Spent: **¥25,000** (no change, paid with points)
- Tier: Platinum (no change)
- Points Earned: **0 points** (paid with points)
- Final Points Balance: 5,000 - 100 = **4,900 points**

### Test 5: Sale Product Restriction

**Setup:**
- User: Gold tier, ¥10,000 cumulative spent, 1,000 points
- Order: ¥200 (contains on-sale product)

**Expected Result:**
- Payment: ¥200
- Cumulative Spent: **¥10,000** (no change)
- Tier: Gold (no change)
- Points Earned: **0 points** (sale product)
- Points Redemption: **Disabled** (cannot use points)
- Final Points Balance: **1,000 points** (no change)

---

## 8. Database Schema

### Users Table

```sql
CREATE TABLE users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255),
  email VARCHAR(320),
  tier ENUM('bronze', 'silver', 'gold', 'platinum') DEFAULT 'bronze',
  cumulative_spent DECIMAL(10, 2) DEFAULT 0.00,
  points_balance INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

### Products Table

```sql
CREATE TABLE products (
  id INT PRIMARY KEY AUTO_INCREMENT,
  names JSON, -- {"zh": "经典珍珠奶茶", "en": "Classic Bubble Tea", "ru": "Классический молочный чай"}
  is_on_sale BOOLEAN DEFAULT FALSE,
  is_promotional BOOLEAN DEFAULT FALSE,
  -- ... other fields
);
```

### Orders Table

```sql
CREATE TABLE orders (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT,
  prefix_id VARCHAR(10),
  subtotal DECIMAL(10, 2),
  delivery_fee DECIMAL(10, 2),
  discount DECIMAL(10, 2),
  points_used INT DEFAULT 0,
  total_amount DECIMAL(10, 2),
  payment_status ENUM('PENDING', 'CAPTURED', 'FAILED', 'REFUNDED'),
  coupon_id INT NULL,
  delivery_address_id INT NULL,
  -- ... other fields
);
```

---

## 9. API Endpoints

### Get User Profile (with Tier Info)

**Endpoint:** `trpc.auth.me.useQuery()`

**Response:**
```json
{
  "id": 1,
  "name": "inab NTly",
  "tier": "platinum",
  "cumulativeSpent": "25000.00",
  "pointsBalance": 5000
}
```

### Create Order

**Endpoint:** `trpc.orders.create.useMutation()`

**Input:**
```json
{
  "prefixId": "P",
  "deliveryMethod": "pickup",
  "couponId": null,
  "usePoints": false,
  "deliveryAddressId": null
}
```

**Response:**
```json
{
  "success": true,
  "order": {
    "id": 123,
    "pickupCode": "P001",
    "totalAmount": "150.00",
    "pointsEarned": 30
  }
}
```

---

## 10. Security Considerations

1. **Server-Side Validation:** All tier calculations and points awards MUST happen on the server
2. **Transaction Integrity:** Use database transactions to ensure atomic operations
3. **Points Balance Check:** Always verify user has sufficient points before redemption
4. **Tier Manipulation Prevention:** Never trust client-side tier data
5. **Audit Logging:** Log all tier upgrades and points transactions for compliance

---

## 11. Future Enhancements

1. **Points Expiration:** Implement 1-year expiration for earned points
2. **Tier Downgrade:** Downgrade tier if cumulative spent decreases (refunds)
3. **Bonus Events:** Temporary 2x/3x points multipliers for special promotions
4. **Referral Points:** Award points for successful referrals
5. **Birthday Bonus:** Extra points on user's birthday month

---

## 12. Troubleshooting

### Issue: User not receiving points after order

**Checklist:**
1. Verify order payment status is `CAPTURED`
2. Check if order used a coupon (`couponId` is not null)
3. Check if cart contained sale/promotional products
4. Verify `canEarnPoints()` returned `true`
5. Check database transaction logs

### Issue: Tier not upgrading

**Checklist:**
1. Verify `cumulativeSpent` was updated correctly
2. Check `calculateUserTier()` logic in `pointsEngine.ts`
3. Verify tier thresholds: Bronze (0), Silver (2000), Gold (8000), Platinum (20000)
4. Check database enum values match code enum values

### Issue: Points switch disabled in checkout

**Checklist:**
1. Check if user has sufficient points balance
2. Verify no coupon is selected
3. Check if cart contains products with `isOnSale` or `isPromotional` flags
4. Inspect browser console for `pointsRestricted` flag value

---

**Last Updated:** January 4, 2026  
**Version:** 1.0.0  
**Author:** Manus AI Development Team
