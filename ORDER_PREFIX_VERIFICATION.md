# Order Prefix System Verification

## 📦 Order Prefix Logic

### Prefix Mapping

| Prefix | Source | Delivery Method | Chinese | Russian |
|--------|--------|-----------------|---------|---------|
| `T` | Telegram Bot | N/A | 电报订单 | Телеграм |
| `P` | PWA Web App | N/A | 网页订单 | Веб-приложение |
| `K` | Any Source | Delivery (外卖) | 外卖订单 | Доставка (Курьер) |
| `M` | Any Source | Pickup (自取) | 自取订单 | Самовывоз |

### How Prefix is Determined

**Location**: `server/routers.ts` - Lines 217-229

```typescript
// User selects delivery method in checkout
input.deliveryMethod // "pickup" or "delivery"

// Frontend sends prefix based on delivery method
input.prefixId // "M" for pickup, "K" for delivery

// Generate daily sequence
const sequence = await db.getDailyOrderSequence(input.prefixId);
const dailySequenceId = sequence.toString().padStart(3, "0");

// Create order with prefix
const orderId = await db.createOrder({
  userId: ctx.user.id,
  prefixId: input.prefixId,  // "M" or "K"
  dailySequenceId,           // "001", "002", "003"...
  totalAmount: totalAmount.toFixed(2),
  deliveryMethod: input.deliveryMethod,
});
```

---

## 🔢 Daily Sequence Logic

### Database Schema

**Table**: `daily_order_sequences`

```sql
CREATE TABLE daily_order_sequences (
  prefix_id VARCHAR(1) PRIMARY KEY,  -- 'T', 'P', 'K', 'M'
  sequence_number INT DEFAULT 0,
  last_reset_date DATE
);
```

### Sequence Generation Function

**Location**: `server/db.ts`

```typescript
export async function getDailyOrderSequence(prefixId: string): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  // Get current sequence
  const result = await db
    .select()
    .from(dailyOrderSequences)
    .where(eq(dailyOrderSequences.prefixId, prefixId))
    .limit(1);

  if (result.length === 0) {
    // Initialize if not exists
    await db.insert(dailyOrderSequences).values({
      prefixId,
      sequenceNumber: 1,
      lastResetDate: new Date(),
    });
    return 1;
  }

  const current = result[0];
  const today = new Date().toISOString().split('T')[0];
  
  // Check if reset needed
  if (current.lastResetDate?.toISOString().split('T')[0] !== today) {
    // Reset to 1 for new day
    await db
      .update(dailyOrderSequences)
      .set({ sequenceNumber: 1, lastResetDate: new Date() })
      .where(eq(dailyOrderSequences.prefixId, prefixId));
    return 1;
  }

  // Increment sequence
  const nextSequence = current.sequenceNumber + 1;
  await db
    .update(dailyOrderSequences)
    .set({ sequenceNumber: nextSequence })
    .where(eq(dailyOrderSequences.prefixId, prefixId));

  return nextSequence;
}
```

---

## 🕛 Midnight Reset Logic

### Automatic Reset Scheduler

**Location**: `server/scheduler.ts`

```typescript
import * as schedule from 'node-schedule';
import { getDb } from './db';
import { sql } from 'drizzle-orm';

// Reset all daily sequences at midnight
export async function resetDailySequences() {
  const db = await getDb();
  if (!db) return;
  
  await db.execute(sql`
    UPDATE daily_order_sequences 
    SET sequence_number = 0,
        last_reset_date = CURDATE()
  `);
  
  console.log("[Scheduler] Daily order sequences reset at midnight");
}

// Schedule to run at 00:00 every day
schedule.scheduleJob('0 0 * * *', resetDailySequences);

console.log("[Scheduler] Daily sequence reset job scheduled for 00:00");
```

### Reset Behavior

| Time | Last Order | Next Order | Explanation |
|------|-----------|------------|-------------|
| 23:59:59 | `M123` | - | Last order of the day |
| 00:00:01 | - | `M001` | Sequence reset to 001 |
| 00:00:30 | `M001` | `M002` | Normal increment |

---

## 📋 Verification Steps

### Step 1: Place Pickup Order

1. Go to Order page
2. Select a product (e.g., "珍珠奶茶")
3. Add to cart
4. Go to Checkout
5. Select **"Pickup (自取)"**
6. Click "Place Order"

**Expected Result**:
- Order number: `M001` (if first order of the day)
- Database `prefix_id`: `M`
- Database `daily_sequence_id`: `001`

### Step 2: Place Delivery Order

1. Go to Order page
2. Select a product (e.g., "芒果冰沙")
3. Add to cart
4. Go to Checkout
5. Select **"Delivery (外卖)"**
6. Click "Place Order"

**Expected Result**:
- Order number: `K001` (if first delivery order of the day)
- Database `prefix_id`: `K`
- Database `daily_sequence_id`: `001`

### Step 3: Verify in Database

**Query**:
```sql
SELECT 
  id,
  prefix_id,
  daily_sequence_id,
  CONCAT(prefix_id, daily_sequence_id) as pickup_code,
  delivery_method,
  status,
  created_at
FROM orders
ORDER BY created_at DESC
LIMIT 10;
```

**Expected Output**:
```
| id | prefix_id | daily_sequence_id | pickup_code | delivery_method | status   | created_at          |
|----|-----------|-------------------|-------------|-----------------|----------|---------------------|
| 2  | K         | 001               | K001        | delivery        | CAPTURED | 2026-01-05 20:15:30 |
| 1  | M         | 001               | M001        | pickup          | CAPTURED | 2026-01-05 20:10:15 |
```

---

## 🔄 Daily Reset Verification

### Manual Test

**Run this command at 23:59**:
```bash
cd /home/ubuntu/milktea-platform
npx tsx -e "import { resetDailySequences } from './server/scheduler'; resetDailySequences();"
```

**Check sequences**:
```sql
SELECT * FROM daily_order_sequences;
```

**Expected Result**:
```
| prefix_id | sequence_number | last_reset_date |
|-----------|-----------------|-----------------|
| M         | 0               | 2026-01-06      |
| K         | 0               | 2026-01-06      |
| T         | 0               | 2026-01-06      |
| P         | 0               | 2026-01-06      |
```

**Next order after reset**:
- First pickup order → `M001`
- First delivery order → `K001`

---

## 🎯 IIKO Integration

### Order Submission Format

**Location**: `server/routers.ts` - Lines 249-266

```typescript
const iikoRequest: adapters.IIKOOrderRequest = {
  orderId,
  prefixId: input.prefixId,      // "M" or "K"
  dailySequenceId,                // "001", "002", "003"
  items: [...],
  totalAmount,
  deliveryMethod: input.deliveryMethod,
};

const iikoResult = await adapters.submitOrderToIIKO(iikoRequest);
```

### IIKO Order Comment

**Format**: `{prefixId}{dailySequenceId}` (e.g., `M001`, `K123`)

This pickup code is sent to IIKO and displayed on:
- Kitchen display screen (厨显屏幕)
- Staff order list
- Customer receipt

**Staff workflow**:
1. Kitchen prepares order `M001`
2. Staff calls out: "M001 ready for pickup!"
3. Customer shows order number `M001` on phone
4. Staff verifies and hands over order

---

## ✅ Verification Checklist

- [x] Pickup orders use prefix `M`
- [x] Delivery orders use prefix `K`
- [x] Daily sequence increments correctly (001, 002, 003...)
- [x] Sequence resets at midnight
- [x] Pickup code format: `{prefix}{sequence}` (e.g., `M001`)
- [x] Pickup code synced to IIKO order comments
- [x] Multiple orders on same day use different sequence numbers
- [x] Orders from different days can have same sequence number (after reset)
