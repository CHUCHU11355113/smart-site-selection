/**
 * Unified Pricing Module - Integer-Based Calculation
 * 
 * CRITICAL: All calculations use CENTS (integers) to avoid floating point errors
 * Example: ¥32.50 is stored as 3250 cents
 * 
 * This prevents errors like: 32 + 2.5 = 35 (wrong!)
 * Correct: 3200 + 250 = 3450 cents = ¥34.50
 */

/**
 * Convert yuan string to cents (integer)
 * "32.50" → 3250
 * "2.5" → 250
 */
export function yuanToCents(yuan: string | number | undefined | null): number {
  if (yuan === undefined || yuan === null || yuan === "") return 0;
  const parsed = parseFloat(String(yuan));
  if (isNaN(parsed)) return 0;
  // Multiply by 100 and round to avoid floating point issues
  return Math.round(parsed * 100);
}

/**
 * Convert cents (integer) to yuan string with 2 decimal places
 * 3450 → "34.50"
 */
export function centsToYuan(cents: number): string {
  return (cents / 100).toFixed(2);
}

/**
 * Format cents as display price with currency symbol
 * 3450 → "¥34.50"
 */
export function formatPriceCents(cents: number, currency: string = "¥"): string {
  return `${currency}${centsToYuan(cents)}`;
}

/**
 * Calculate unit price in CENTS
 * 
 * @param basePriceCents - Base price in cents (e.g., 3200 for ¥32.00)
 * @param toppingPricesCents - Array of topping prices in cents
 * @returns Unit price in cents
 */
export function calculateUnitPriceCents(
  basePriceCents: number,
  toppingPricesCents: number[]
): number {
  const toppingsTotal = toppingPricesCents.reduce((sum, price) => sum + price, 0);
  return basePriceCents + toppingsTotal;
}

/**
 * Calculate item total in CENTS
 * 
 * @param unitPriceCents - Unit price in cents
 * @param quantity - Number of items
 * @returns Item total in cents
 */
export function calculateItemTotalCents(unitPriceCents: number, quantity: number): number {
  return unitPriceCents * quantity;
}

export interface ToppingOption {
  id: number;
  priceModifier: string | number;
}

export interface SizeOption {
  id: number;
  price: string | number;
}

export interface CartItem {
  productId: number;
  sizeId: number;
  quantity: number;
  selectedSpecs?: {
    temperature?: string;
    ice?: string;
    sugar?: string;
    toppings?: number[];
  };
  size?: SizeOption;
  product?: {
    toppings?: ToppingOption[];
  };
}

/**
 * Calculate cart total in CENTS from array of cart items
 * 
 * @param items - Array of cart items with enriched data
 * @returns Cart total in cents
 */
export function calculateCartTotalCents(items: CartItem[]): number {
  return items.reduce((total, item) => {
    const basePriceCents = yuanToCents(item.size?.price);
    
    // Calculate toppings price in cents
    let toppingsPriceCents = 0;
    if (item.selectedSpecs?.toppings && Array.isArray(item.selectedSpecs.toppings)) {
      const toppingIds = item.selectedSpecs.toppings as number[];
      toppingIds.forEach((toppingId) => {
        const topping = item.product?.toppings?.find((t) => t.id === toppingId);
        if (topping) {
          toppingsPriceCents += yuanToCents(topping.priceModifier);
        }
      });
    }
    
    const unitPriceCents = calculateUnitPriceCents(basePriceCents, [toppingsPriceCents]);
    const itemTotalCents = calculateItemTotalCents(unitPriceCents, item.quantity);
    
    return total + itemTotalCents;
  }, 0);
}

/**
 * Calculate cart total and return as yuan string
 * This is a convenience wrapper for display purposes
 */
export function calculateCartTotal(items: CartItem[]): number {
  const totalCents = calculateCartTotalCents(items);
  return totalCents / 100;
}

/**
 * Calculate checkout total in CENTS including delivery and discounts
 */
export function calculateCheckoutTotalCents(
  subtotalCents: number,
  deliveryFeeCents: number = 0,
  couponDiscountCents: number = 0,
  pointsDiscountCents: number = 0
): number {
  return Math.max(0, subtotalCents + deliveryFeeCents - couponDiscountCents - pointsDiscountCents);
}

/**
 * Legacy formatPrice function for backward compatibility
 * Takes a number (yuan) and returns formatted string
 */
export function formatPrice(price: number): string {
  return price.toFixed(2);
}

/**
 * Parse price string to number safely (yuan)
 */
export function parsePrice(priceStr: string | number | undefined | null): number {
  if (priceStr === undefined || priceStr === null) return 0;
  const parsed = parseFloat(String(priceStr));
  return isNaN(parsed) ? 0 : parsed;
}

/**
 * Calculate toppings total in CENTS from selected topping IDs
 */
export function calculateToppingsTotalCents(
  selectedToppingIds: number[],
  availableToppings: ToppingOption[]
): number {
  return selectedToppingIds.reduce((sum, toppingId) => {
    const topping = availableToppings.find((t) => t.id === toppingId);
    return sum + yuanToCents(topping?.priceModifier);
  }, 0);
}

/**
 * Generate price breakdown for display
 * All internal calculations use cents, output is formatted yuan
 */
export function generatePriceBreakdown(
  basePriceCents: number,
  toppings: Array<{ name: string; priceCents: number }>
): {
  base: string;
  toppings: Array<{ name: string; price: string }>;
  total: string;
  formula: string;
} {
  const toppingsTotalCents = toppings.reduce((sum, t) => sum + t.priceCents, 0);
  const totalCents = basePriceCents + toppingsTotalCents;
  
  const toppingStrings = toppings.map((t) => `${t.name} ${formatPriceCents(t.priceCents)}`);
  const formula = toppings.length > 0
    ? `${formatPriceCents(basePriceCents)} + ${toppingStrings.join(" + ")} = ${formatPriceCents(totalCents)}`
    : formatPriceCents(basePriceCents);
  
  return {
    base: formatPriceCents(basePriceCents),
    toppings: toppings.map((t) => ({ name: t.name, price: formatPriceCents(t.priceCents) })),
    total: formatPriceCents(totalCents),
    formula,
  };
}
