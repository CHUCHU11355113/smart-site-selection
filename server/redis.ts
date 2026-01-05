import { createClient } from "redis";

let redisClient: ReturnType<typeof createClient> | null = null;

async function getRedisClient() {
  if (!redisClient) {
    // Use in-memory fallback if Redis is not available
    console.warn("[Redis] Using in-memory cart storage (Redis not configured)");
    return null;
  }

  if (!redisClient.isOpen) {
    await redisClient.connect();
  }

  return redisClient;
}

// In-memory fallback for development
const memoryStore = new Map<string, Map<string, string>>();

export interface CartItem {
  productId: number;
  sizeId: number;
  quantity: number;
  selectedSpecs: Record<string, any>;
}

function generateCartItemKey(item: Omit<CartItem, "quantity">): string {
  const specsBase64 = Buffer.from(JSON.stringify(item.selectedSpecs)).toString('base64');
  return `${item.productId}:${item.sizeId}:${specsBase64}`;
}

export async function addToCart(userId: number, item: CartItem): Promise<void> {
  const client = await getRedisClient();
  const cartKey = `cart:${userId}`;
  const itemKey = generateCartItemKey(item);

  if (client) {
    await client.hSet(cartKey, itemKey, item.quantity.toString());
    await client.expire(cartKey, 48 * 60 * 60); // 48 hours TTL
  } else {
    // In-memory fallback
    if (!memoryStore.has(cartKey)) {
      memoryStore.set(cartKey, new Map());
    }
    memoryStore.get(cartKey)!.set(itemKey, item.quantity.toString());
  }
}

export async function updateCartItem(
  userId: number,
  item: Omit<CartItem, "quantity">,
  quantity: number
): Promise<void> {
  const client = await getRedisClient();
  const cartKey = `cart:${userId}`;
  const itemKey = generateCartItemKey(item);

  if (quantity <= 0) {
    await removeFromCart(userId, item);
    return;
  }

  if (client) {
    await client.hSet(cartKey, itemKey, quantity.toString());
    await client.expire(cartKey, 48 * 60 * 60);
  } else {
    if (!memoryStore.has(cartKey)) {
      memoryStore.set(cartKey, new Map());
    }
    memoryStore.get(cartKey)!.set(itemKey, quantity.toString());
  }
}

export async function removeFromCart(userId: number, item: Omit<CartItem, "quantity">): Promise<void> {
  const client = await getRedisClient();
  const cartKey = `cart:${userId}`;
  const itemKey = generateCartItemKey(item);

  if (client) {
    await client.hDel(cartKey, itemKey);
  } else {
    memoryStore.get(cartKey)?.delete(itemKey);
  }
}

export async function getCart(userId: number): Promise<CartItem[]> {
  const client = await getRedisClient();
  const cartKey = `cart:${userId}`;

  let cartData: Record<string, string>;

  if (client) {
    cartData = await client.hGetAll(cartKey);
  } else {
    const cart = memoryStore.get(cartKey);
    cartData = cart ? Object.fromEntries(cart.entries()) : {};
  }

  const items: CartItem[] = [];

  for (const [itemKey, quantityStr] of Object.entries(cartData)) {
    try {
      const [productId, sizeId, specsBase64] = itemKey.split(":");
      const specsJson = Buffer.from(specsBase64, 'base64').toString('utf-8');
      items.push({
        productId: parseInt(productId),
        sizeId: parseInt(sizeId),
        quantity: parseInt(quantityStr),
        selectedSpecs: JSON.parse(specsJson),
      });
    } catch (error) {
      console.error("[Redis] Failed to parse cart item:", itemKey, error);
    }
  }

  return items;
}

export async function clearCart(userId: number): Promise<void> {
  const client = await getRedisClient();
  const cartKey = `cart:${userId}`;

  if (client) {
    await client.del(cartKey);
  } else {
    memoryStore.delete(cartKey);
  }
}
