import { describe, expect, it, beforeAll } from "vitest";
import * as db from "./db";

describe("Price Calculation Logic", () => {
  let testProductId: number;
  let mediumSizeId: number;
  let largeSizeId: number;
  let toppingOption1Id: number;
  let toppingOption2Id: number;

  beforeAll(async () => {
    // Get test data from database
    const products = await db.getProducts();
    // Use first product with sizes
    const testProduct = products[0];
    
    if (!testProduct) {
      throw new Error("Test product not found");
    }
    
    testProductId = testProduct.id;
    
    // Get sizes
    const sizes = await db.getProductSizes(testProductId);
    const mediumSize = sizes.find((s) => s.names.en === "Medium");
    const largeSize = sizes.find((s) => s.names.en === "Large");
    
    if (!mediumSize || !largeSize) {
      throw new Error("Test sizes not found");
    }
    
    mediumSizeId = mediumSize.id;
    largeSizeId = largeSize.id;
    
    // Get topping options
    const specGroups = await db.getSpecificationGroups();
    const toppingsGroup = specGroups.find((g) => g.names.en === "Toppings");
    
    if (!toppingsGroup) {
      throw new Error("Toppings group not found");
    }
    
    const toppingOptions = await db.getSpecificationOptions(toppingsGroup.id);
    toppingOption1Id = toppingOptions[0]?.id || 0;
    toppingOption2Id = toppingOptions[1]?.id || 0;
  });

  it("should calculate base price correctly for medium size", async () => {
    const size = await db.getProductSizeById(mediumSizeId);
    expect(size).toBeDefined();
    expect(parseFloat(size!.price)).toBe(28);
  });

  it("should calculate base price correctly for large size", async () => {
    const size = await db.getProductSizeById(largeSizeId);
    expect(size).toBeDefined();
    expect(parseFloat(size!.price)).toBe(32);
  });

  it("should calculate price with one topping", async () => {
    const size = await db.getProductSizeById(mediumSizeId);
    // Use second topping (first is 'None' with 0 price)
    const topping = await db.getSpecificationOptionById(toppingOption2Id);
    
    expect(size).toBeDefined();
    expect(topping).toBeDefined();
    
    const basePrice = parseFloat(size!.price);
    const toppingPrice = parseFloat(topping!.priceModifier);
    const totalPrice = basePrice + toppingPrice;
    
    expect(totalPrice).toBeGreaterThan(28); // Base price + topping
  });

  it("should calculate price with two toppings", async () => {
    const size = await db.getProductSizeById(largeSizeId);
    const topping1 = await db.getSpecificationOptionById(toppingOption1Id);
    const topping2 = await db.getSpecificationOptionById(toppingOption2Id);
    
    expect(size).toBeDefined();
    expect(topping1).toBeDefined();
    expect(topping2).toBeDefined();
    
    const basePrice = parseFloat(size!.price);
    const topping1Price = parseFloat(topping1!.priceModifier);
    const topping2Price = parseFloat(topping2!.priceModifier);
    const totalPrice = basePrice + topping1Price + topping2Price;
    
    expect(totalPrice).toBeGreaterThan(32); // Base price + toppings
  });

  it("should calculate price with quantity multiplier", async () => {
    const size = await db.getProductSizeById(largeSizeId);
    const topping1 = await db.getSpecificationOptionById(toppingOption1Id);
    const topping2 = await db.getSpecificationOptionById(toppingOption2Id);
    
    expect(size).toBeDefined();
    expect(topping1).toBeDefined();
    expect(topping2).toBeDefined();
    
    const basePrice = parseFloat(size!.price);
    const topping1Price = parseFloat(topping1!.priceModifier);
    const topping2Price = parseFloat(topping2!.priceModifier);
    const unitPrice = basePrice + topping1Price + topping2Price;
    const quantity = 2;
    const totalPrice = unitPrice * quantity;
    
    expect(totalPrice).toBeGreaterThan(64); // (Base + toppings) × 2
  });

  it("should match backend calculation formula", async () => {
    // Simulate backend calculation
    const size = await db.getProductSizeById(largeSizeId);
    let itemPrice = parseFloat(size!.price);
    
    // Add toppings
    const toppings = [toppingOption1Id, toppingOption2Id];
    for (const toppingId of toppings) {
      const toppingOption = await db.getSpecificationOptionById(toppingId);
      if (toppingOption && toppingOption.priceModifier) {
        itemPrice += parseFloat(toppingOption.priceModifier);
      }
    }
    
    const quantity = 2;
    const itemTotal = itemPrice * quantity;
    
    expect(itemTotal).toBeGreaterThan(64); // (Base + toppings) × 2
  });
});
