import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, decimal, json, boolean } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  tier: mysqlEnum("tier", ["bronze", "silver", "gold", "platinum"]).default("bronze").notNull(),
  cumulativeSpent: decimal("cumulativeSpent", { precision: 10, scale: 2 }).default("0.00").notNull(),
  pointsBalance: int("pointsBalance").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Product categories with multi-language support
 */
export const categories = mysqlTable("categories", {
  id: int("id").autoincrement().primaryKey(),
  names: json("names").$type<{ zh: string; en: string; ru: string }>().notNull(),
  displayOrder: int("displayOrder").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Category = typeof categories.$inferSelect;
export type InsertCategory = typeof categories.$inferInsert;

/**
 * Products with multi-language names, descriptions, and stock type
 */
export const products = mysqlTable("products", {
  id: int("id").autoincrement().primaryKey(),
  categoryId: int("categoryId").notNull().references(() => categories.id, { onDelete: "cascade" }),
  names: json("names").$type<{ zh: string; en: string; ru: string }>().notNull(),
  descriptions: json("descriptions").$type<{ zh: string; en: string; ru: string }>().notNull(),
  imageUrl: varchar("imageUrl", { length: 500 }),
  stockType: mysqlEnum("stockType", ["INSTANT", "PHYSICAL"]).default("INSTANT").notNull(),
  inventory: int("inventory").default(0).notNull(),
  isOnSale: boolean("isOnSale").default(false).notNull(),
  isPromotional: boolean("isPromotional").default(false).notNull(),
  defaultTemperature: mysqlEnum("defaultTemperature", ["Cold", "Hot"]).default("Cold").notNull(),
  displayOrder: int("displayOrder").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Product = typeof products.$inferSelect;
export type InsertProduct = typeof products.$inferInsert;

/**
 * Product sizes (cup sizes) with multi-language names and prices
 */
export const productSizes = mysqlTable("productSizes", {
  id: int("id").autoincrement().primaryKey(),
  productId: int("productId").notNull().references(() => products.id, { onDelete: "cascade" }),
  names: json("names").$type<{ zh: string; en: string; ru: string }>().notNull(),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  displayOrder: int("displayOrder").default(0).notNull(),
});

export type ProductSize = typeof productSizes.$inferSelect;
export type InsertProductSize = typeof productSizes.$inferInsert;

/**
 * Specification groups (ice level, sugar level, toppings, etc.)
 */
export const specificationGroups = mysqlTable("specificationGroups", {
  id: int("id").autoincrement().primaryKey(),
  names: json("names").$type<{ zh: string; en: string; ru: string }>().notNull(),
  selectionType: mysqlEnum("selectionType", ["single", "multiple"]).notNull(),
  displayOrder: int("displayOrder").default(0).notNull(),
});

export type SpecificationGroup = typeof specificationGroups.$inferSelect;
export type InsertSpecificationGroup = typeof specificationGroups.$inferInsert;

/**
 * Specification options (e.g., "Regular Ice", "Less Ice", "Boba", etc.)
 */
export const specificationOptions = mysqlTable("specificationOptions", {
  id: int("id").autoincrement().primaryKey(),
  groupId: int("groupId").notNull().references(() => specificationGroups.id, { onDelete: "cascade" }),
  names: json("names").$type<{ zh: string; en: string; ru: string }>().notNull(),
  priceModifier: decimal("priceModifier", { precision: 10, scale: 2 }).default("0.00").notNull(),
  displayOrder: int("displayOrder").default(0).notNull(),
});

export type SpecificationOption = typeof specificationOptions.$inferSelect;
export type InsertSpecificationOption = typeof specificationOptions.$inferInsert;

/**
 * Links products to specification groups they support
 */
export const productSpecifications = mysqlTable("productSpecifications", {
  productId: int("productId").notNull().references(() => products.id, { onDelete: "cascade" }),
  specGroupId: int("specGroupId").notNull().references(() => specificationGroups.id, { onDelete: "cascade" }),
});

export type ProductSpecification = typeof productSpecifications.$inferSelect;
export type InsertProductSpecification = typeof productSpecifications.$inferInsert;

/**
 * Orders with payment state machine and IIKO integration
 */
export const orders = mysqlTable("orders", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  prefixId: varchar("prefixId", { length: 1 }).notNull(), // T, P, K, M
  dailySequenceId: varchar("dailySequenceId", { length: 10 }).notNull(),
  pickupCode: varchar("pickupCode", { length: 10 }).notNull(),
  status: mysqlEnum("status", ["PENDING", "AUTHORIZED", "CAPTURED", "VOIDED", "FAILED"]).default("PENDING").notNull(),
  totalAmount: decimal("totalAmount", { precision: 10, scale: 2 }).notNull(),
  discountAmount: decimal("discountAmount", { precision: 10, scale: 2 }).default("0.00").notNull(),
  deliveryFee: decimal("deliveryFee", { precision: 10, scale: 2 }).default("0.00").notNull(),
  pointsUsed: int("pointsUsed").default(0).notNull(),
  couponId: int("couponId").references(() => coupons.id),
  paymentGatewayTxId: varchar("paymentGatewayTxId", { length: 255 }),
  iikoOrderId: varchar("iikoOrderId", { length: 255 }),
  deliveryMethod: mysqlEnum("deliveryMethod", ["pickup", "delivery"]).default("pickup").notNull(),
  deliveryAddressId: int("deliveryAddressId").references(() => userAddresses.id),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Order = typeof orders.$inferSelect;
export type InsertOrder = typeof orders.$inferInsert;

/**
 * Order items with selected specifications
 */
export const orderItems = mysqlTable("orderItems", {
  id: int("id").autoincrement().primaryKey(),
  orderId: int("orderId").notNull().references(() => orders.id, { onDelete: "cascade" }),
  productId: int("productId").notNull().references(() => products.id),
  sizeId: int("sizeId").notNull().references(() => productSizes.id),
  quantity: int("quantity").default(1).notNull(),
  unitPrice: decimal("unitPrice", { precision: 10, scale: 2 }).notNull(),
  selectedSpecs: json("selectedSpecs").$type<Record<string, any>>().notNull(),
});

export type OrderItem = typeof orderItems.$inferSelect;
export type InsertOrderItem = typeof orderItems.$inferInsert;

/**
 * Coupon templates
 */
export const coupons = mysqlTable("coupons", {
  id: int("id").autoincrement().primaryKey(),
  code: varchar("code", { length: 50 }).notNull().unique(),
  type: mysqlEnum("type", ["fixed", "percentage"]).notNull(),
  value: decimal("value", { precision: 10, scale: 2 }).notNull(),
  minOrderAmount: decimal("minOrderAmount", { precision: 10, scale: 2 }),
  expiresAt: timestamp("expiresAt").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Coupon = typeof coupons.$inferSelect;
export type InsertCoupon = typeof coupons.$inferInsert;

/**
 * User coupons with usage tracking
 */
export const userCoupons = mysqlTable("userCoupons", {
  userId: int("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  couponId: int("couponId").notNull().references(() => coupons.id, { onDelete: "cascade" }),
  isUsed: boolean("isUsed").default(false).notNull(),
  usedAt: timestamp("usedAt"),
});

export type UserCoupon = typeof userCoupons.$inferSelect;
export type InsertUserCoupon = typeof userCoupons.$inferInsert;

/**
 * Global application settings (language, etc.)
 */
export const appSettings = mysqlTable("appSettings", {
  key: varchar("key", { length: 255 }).primaryKey(),
  value: text("value").notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type AppSetting = typeof appSettings.$inferSelect;
export type InsertAppSetting = typeof appSettings.$inferInsert;

/**
 * User addresses for delivery
 */
export const userAddresses = mysqlTable("userAddresses", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  recipientName: varchar("recipientName", { length: 100 }).notNull(),
  label: varchar("label", { length: 100 }), // Home, Work, etc.
  fullAddress: text("fullAddress").notNull(),
  postalCode: varchar("postalCode", { length: 20 }),
  phoneNumber: varchar("phoneNumber", { length: 20 }).notNull(),
  isDefault: boolean("isDefault").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type UserAddress = typeof userAddresses.$inferSelect;
export type InsertUserAddress = typeof userAddresses.$inferInsert;

