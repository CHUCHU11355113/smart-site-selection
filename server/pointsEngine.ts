/**
 * Dynamic Points Engine
 * 
 * Core Rules:
 * - 1 point = 1 ruble (constant exchange rate)
 * - Points earning rate is configurable (e.g., earn 1 point per 10 rubles spent)
 * - Tier multipliers: Bronze (1x), Silver (1.5x), Gold (2x)
 * - Tier upgrades based on cumulative spent amount
 * - Exclusion rules: Orders with coupons, on-sale products, or promotional products cannot earn or use points
 */

export type UserTier = "bronze" | "silver" | "gold" | "platinum";

export interface TierConfig {
  tier: UserTier;
  multiplier: number;
  minSpent: number; // Minimum cumulative spent to reach this tier
}

// 4-Level Tier System with Cashback Multipliers
// Thresholds: [0, 2000, 8000, 20000] rubles
// Cashback rates: [10%, 12%, 15%, 20%]
export const TIER_CONFIGS: TierConfig[] = [
  { tier: "bronze", multiplier: 0.10, minSpent: 0 },
  { tier: "silver", multiplier: 0.12, minSpent: 2000 },
  { tier: "gold", multiplier: 0.15, minSpent: 8000 },
  { tier: "platinum", multiplier: 0.20, minSpent: 20000 },
];

/**
 * Determine user tier based on cumulative spent amount
 */
export function calculateUserTier(cumulativeSpent: number): UserTier {
  // Find the highest tier the user qualifies for
  let qualifiedTier: UserTier = "bronze";
  
  for (const config of TIER_CONFIGS) {
    if (cumulativeSpent >= config.minSpent) {
      qualifiedTier = config.tier;
    }
  }
  
  return qualifiedTier;
}

/**
 * Get tier configuration by tier name
 */
export function getTierConfig(tier: UserTier): TierConfig {
  return TIER_CONFIGS.find((c) => c.tier === tier) || TIER_CONFIGS[0];
}

/**
 * Get the next tier and remaining amount needed
 */
export function getNextTierInfo(cumulativeSpent: number): {
  currentTier: UserTier;
  nextTier: UserTier | null;
  remainingAmount: number;
} {
  const currentTier = calculateUserTier(cumulativeSpent);
  const currentIndex = TIER_CONFIGS.findIndex((c) => c.tier === currentTier);
  
  if (currentIndex === TIER_CONFIGS.length - 1) {
    // Already at max tier
    return {
      currentTier,
      nextTier: null,
      remainingAmount: 0,
    };
  }
  
  const nextTierConfig = TIER_CONFIGS[currentIndex + 1];
  return {
    currentTier,
    nextTier: nextTierConfig.tier,
    remainingAmount: nextTierConfig.minSpent - cumulativeSpent,
  };
}

/**
 * Calculate points to earn from an order
 * 
 * @param actualPaidAmount - The actual amount paid (after discounts, before points redemption)
 * @param userTier - Current user tier
 * @param pointsEarningRatio - Base ratio (e.g., 10 means 1 point per 10 rubles)
 * @param hasExclusionFlags - Whether order has coupons, sale items, or promotional items
 * @returns Points to award
 */
export function calculatePointsToEarn(
  actualPaidAmount: number,
  userTier: UserTier,
  pointsEarningRatio: number,
  hasExclusionFlags: boolean
): number {
  // Exclusion rule: No points for orders with coupons, sale items, or promotional items
  if (hasExclusionFlags) {
    return 0;
  }
  
  // Base points = actualPaidAmount / pointsEarningRatio
  const basePoints = actualPaidAmount / pointsEarningRatio;
  
  // Apply tier multiplier
  const tierConfig = getTierConfig(userTier);
  const earnedPoints = Math.floor(basePoints * tierConfig.multiplier);
  
  return earnedPoints;
}

/**
 * Check if an order can use points for redemption
 * 
 * @param hasCoupon - Whether order uses a coupon
 * @param hasOnSaleProducts - Whether order contains on-sale products
 * @param hasPromotionalProducts - Whether order contains promotional products
 * @returns true if points can be used, false otherwise
 */
export function canUsePoints(
  hasCoupon: boolean,
  hasOnSaleProducts: boolean,
  hasPromotionalProducts: boolean
): boolean {
  // Exclusion rule: Cannot use points if order has coupons, sale items, or promotional items
  return !hasCoupon && !hasOnSaleProducts && !hasPromotionalProducts;
}

/**
 * Calculate order exclusion flags
 */
export interface OrderExclusionFlags {
  hasCoupon: boolean;
  hasOnSaleProducts: boolean;
  hasPromotionalProducts: boolean;
  canUsePoints: boolean;
  canEarnPoints: boolean;
}

export function calculateOrderExclusionFlags(
  hasCoupon: boolean,
  products: Array<{ isOnSale: boolean; isPromotional: boolean }>
): OrderExclusionFlags {
  const hasOnSaleProducts = products.some((p) => p.isOnSale);
  const hasPromotionalProducts = products.some((p) => p.isPromotional);
  
  const canUse = canUsePoints(hasCoupon, hasOnSaleProducts, hasPromotionalProducts);
  const hasExclusion = hasCoupon || hasOnSaleProducts || hasPromotionalProducts;
  
  return {
    hasCoupon,
    hasOnSaleProducts,
    hasPromotionalProducts,
    canUsePoints: canUse,
    canEarnPoints: !hasExclusion,
  };
}
