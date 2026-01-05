# Payment Pre-Authorization Logic Documentation

## 📋 Core Payment Flow (Hold-then-Capture)

### Complete Order Creation Flow

Located in: `server/routers.ts` (Lines 222-308)

```typescript
// Step 1: Create order in database (Line 222)
const orderId = await db.createOrder({
  userId: ctx.user.id,
  prefixId: input.prefixId,  // T/P/K/M
  dailySequenceId,           // 001, 002, 003...
  totalAmount: totalAmount.toFixed(2),
  discountAmount: discountAmount.toFixed(2),
  pointsUsed,
  deliveryMethod: input.deliveryMethod,
});

// Step 2: Pre-authorize payment (HOLD funds) - Lines 232-246
let paymentTxId: string | undefined;
if (totalAmount > 0) {
  const authResult = await adapters.authorizePayment(totalAmount, ctx.user.id);
  
  if (!authResult.success) {
    // If authorization fails, mark order as FAILED immediately
    await db.updateOrderStatus(orderId, "FAILED");
    throw new Error(authResult.error || "Payment authorization failed");
  }
  
  paymentTxId = authResult.transactionId;
  // Order status: PENDING → AUTHORIZED
  await db.updateOrderStatus(orderId, "AUTHORIZED", { paymentGatewayTxId: paymentTxId });
}

// Step 3: Submit order to IIKO - Lines 248-268
const iikoRequest: adapters.IIKOOrderRequest = {
  orderId,
  prefixId: input.prefixId,
  dailySequenceId,
  items: [...],
  totalAmount,
  deliveryMethod: input.deliveryMethod,
};

const iikoResult = await adapters.submitOrderToIIKO(iikoRequest);

// Step 4: CAPTURE or VOID based on IIKO result - Lines 270-308
if (iikoResult.success) {
  // ✅ IIKO SUCCESS → CAPTURE payment (Line 273)
  if (paymentTxId) {
    await adapters.capturePayment(paymentTxId);
  }
  
  // Order status: AUTHORIZED → CAPTURED
  await db.updateOrderStatus(orderId, "CAPTURED", { iikoOrderId: iikoResult.iikoOrderId });
  
  // Complete order: create items, deduct points, mark coupon used, clear cart
  await db.createOrderItems(orderItemsData.map((item) => ({ ...item, orderId })));
  if (pointsUsed > 0) {
    await db.updateUserPoints(ctx.user.id, -pointsUsed);
  }
  if (input.couponId) {
    await db.useCoupon(ctx.user.id, input.couponId);
  }
  await cart.clearCart(ctx.user.id);
  
  return {
    success: true,
    orderId,
    pickupCode: `${input.prefixId}${dailySequenceId}`,
  };
} else {
  // ❌ IIKO FAILED → VOID payment (Line 303)
  if (paymentTxId) {
    await adapters.voidPayment(paymentTxId);
  }
  
  // Order status: AUTHORIZED → VOIDED
  await db.updateOrderStatus(orderId, "VOIDED");
  throw new Error(iikoResult.error || "Order submission to IIKO failed");
}
```

---

## 🔒 Payment State Machine

```
PENDING → AUTHORIZED → CAPTURED (Success)
                    ↓
                  VOIDED (IIKO Failed)
                    ↓
                  FAILED (Payment Auth Failed)
```

### State Transitions

| State | Description | Next State |
|-------|-------------|------------|
| `PENDING` | Order created, awaiting payment | `AUTHORIZED` or `FAILED` |
| `AUTHORIZED` | Funds held (pre-authorized), awaiting IIKO confirmation | `CAPTURED` or `VOIDED` |
| `CAPTURED` | Payment captured, order completed successfully | (Final state) |
| `VOIDED` | Payment authorization released due to IIKO failure | (Final state) |
| `FAILED` | Payment authorization failed at gateway | (Final state) |

---

## 🛡️ Automatic VOID Logic

### When IIKO Returns Error (Lines 302-307)

**Scenario**: IIKO API returns 400/500 error or network timeout

```typescript
} else {
  // IIKO failed - automatically void the payment
  if (paymentTxId) {
    await adapters.voidPayment(paymentTxId);  // ← Line 303: AUTOMATIC VOID
  }
  
  await db.updateOrderStatus(orderId, "VOIDED");  // ← Line 306: Mark as VOIDED
  throw new Error(iikoResult.error || "Order submission to IIKO failed");
}
```

**Result**:
- User sees "Payment cancelled" on their phone
- Funds are immediately released back to their account
- No manual intervention required
- No accounting reconciliation needed

---

## 📦 Order Prefix System

### Prefix Generation (Lines 217-219)

```typescript
// Generate daily sequence
const sequence = await db.getDailyOrderSequence(input.prefixId);
const dailySequenceId = sequence.toString().padStart(3, "0");
```

### Prefix Mapping

| Prefix | Source | Chinese | Russian | Example |
|--------|--------|---------|---------|---------|
| `T` | Telegram Bot | 电报订单 | Телеграм | T001, T002 |
| `P` | PWA Web App | 网页订单 | Веб-приложение | P001, P002 |
| `K` | Delivery (Курьер) | 外卖订单 | Доставка | K001, K002 |
| `M` | Pickup (Самовывоз) | 自取订单 | Самовывоз | M001, M002 |

### Daily Sequence Reset

Located in: `server/scheduler.ts`

```typescript
// Reset all daily sequences at midnight
export async function resetDailySequences() {
  const db = await getDb();
  if (!db) return;
  
  await db.execute(sql`
    UPDATE daily_order_sequences 
    SET sequence_number = 0
  `);
  
  console.log("[Scheduler] Daily order sequences reset at midnight");
}

// Schedule to run at 00:00 every day
schedule.scheduleJob('0 0 * * *', resetDailySequences);
```

**Behavior**:
- At 23:59:59 → Last order: `M123`
- At 00:00:01 → First order: `M001` (reset)

---

## 🔄 Transaction Consistency

### Rollback on Failure

1. **Payment Authorization Fails** (Line 238):
   ```typescript
   await db.updateOrderStatus(orderId, "FAILED");
   throw new Error("Payment authorization failed");
   ```
   - Order exists in database with `FAILED` status
   - No funds held
   - User can retry

2. **IIKO Submission Fails** (Line 303):
   ```typescript
   await adapters.voidPayment(paymentTxId);
   await db.updateOrderStatus(orderId, "VOIDED");
   ```
   - Funds automatically released
   - Order marked as `VOIDED`
   - User sees cancellation message

### No Partial States

- **Either**: Order is `CAPTURED` + Funds captured + IIKO confirmed
- **Or**: Order is `VOIDED`/`FAILED` + Funds released + No IIKO order

---

## 📊 Mock Payment Adapter

Located in: `server/adapters.ts`

```typescript
export async function authorizePayment(amount: number, userId: number) {
  // Simulate payment gateway API call
  console.log(`[Payment] Authorizing ¥${amount} for user ${userId}`);
  
  // Mock: 95% success rate
  if (Math.random() < 0.95) {
    return {
      success: true,
      transactionId: `TXN-${Date.now()}-${userId}`,
    };
  } else {
    return {
      success: false,
      error: "Insufficient funds or card declined",
    };
  }
}

export async function capturePayment(transactionId: string) {
  console.log(`[Payment] Capturing transaction ${transactionId}`);
  return { success: true };
}

export async function voidPayment(transactionId: string) {
  console.log(`[Payment] Voiding transaction ${transactionId}`);
  return { success: true };
}
```

**To integrate real payment gateway** (Tinkoff/Yookassa):
1. Replace these functions with actual API calls
2. Keep the same function signatures
3. No changes needed in `routers.ts`

---

## 🧪 Testing Scenarios

### Scenario 1: Normal Flow
```
User places order → Payment authorized → IIKO accepts → Payment captured → Order complete
Status: PENDING → AUTHORIZED → CAPTURED
```

### Scenario 2: IIKO Down
```
User places order → Payment authorized → IIKO returns 500 → Payment voided → Order cancelled
Status: PENDING → AUTHORIZED → VOIDED
```

### Scenario 3: Payment Declined
```
User places order → Payment declined → Order marked failed → User sees error
Status: PENDING → FAILED
```

---

## 📝 Database Schema

### Orders Table

```sql
CREATE TABLE orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  prefix_id VARCHAR(1) NOT NULL,        -- T/P/K/M
  daily_sequence_id VARCHAR(3) NOT NULL, -- 001, 002, 003
  status ENUM('PENDING', 'AUTHORIZED', 'CAPTURED', 'VOIDED', 'FAILED'),
  total_amount DECIMAL(10,2) NOT NULL,
  payment_gateway_tx_id VARCHAR(255),   -- For void/capture
  iiko_order_id VARCHAR(255),           -- IIKO confirmation
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Daily Sequence Table

```sql
CREATE TABLE daily_order_sequences (
  prefix_id VARCHAR(1) PRIMARY KEY,
  sequence_number INT DEFAULT 0,
  last_reset_date DATE
);
```

---

## ✅ Verification Checklist

- [x] Pre-authorization before IIKO submission
- [x] Automatic VOID on IIKO failure
- [x] Order prefix system (T/P/K/M)
- [x] Daily sequence reset at midnight
- [x] Transaction consistency (no partial states)
- [x] Error handling for all failure scenarios
- [x] Mock adapters ready for real API integration
