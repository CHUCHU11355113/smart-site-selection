/**
 * Demo Setup Script
 * Creates a Platinum member and marks a product as on-sale for demonstration
 */

import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import { users, products } from "../drizzle/schema.js";
import { eq } from "drizzle-orm";

const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  console.error("DATABASE_URL environment variable is not set");
  process.exit(1);
}

async function setupDemo() {
  console.log("🚀 Setting up demo scenario...\n");

  const connection = await mysql.createConnection(DATABASE_URL);
  const db = drizzle(connection);

  try {
    // 1. Update current user to Platinum tier with high cumulative spent
    console.log("1️⃣ Upgrading user to Platinum tier...");
    const userList = await db.select().from(users).limit(1);
    
    if (userList.length > 0) {
      const userId = userList[0].id;
      await db
        .update(users)
        .set({
          tier: "platinum",
          cumulativeSpent: "25000.00", // Above 20000 threshold
          pointsBalance: 5000, // Give plenty of points
        })
        .where(eq(users.id, userId));
      
      console.log(`   ✅ User ID ${userId} upgraded to PLATINUM`);
      console.log(`   💰 Cumulative spent: ¥25,000`);
      console.log(`   🎁 Points balance: 5,000\n`);
    }

    // 2. Mark first product as on-sale
    console.log("2️⃣ Marking product as ON-SALE...");
    const productList = await db.select().from(products).limit(1);
    
    if (productList.length > 0) {
      const productId = productList[0].id;
      await db
        .update(products)
        .set({
          isOnSale: true,
        })
        .where(eq(products.id, productId));
      
      console.log(`   ✅ Product ID ${productId} marked as ON-SALE`);
      console.log(`   📦 Product: ${productList[0].names.zh || productList[0].names.en}\n`);
    }

    console.log("✨ Demo setup complete!\n");
    console.log("📋 Test scenario:");
    console.log("   1. Add the on-sale product to cart");
    console.log("   2. Go to checkout");
    console.log("   3. Try to enable points redemption");
    console.log("   4. See the restriction warning: '此订单包含特价活动，不可使用/累计积分'\n");

  } catch (error) {
    console.error("❌ Error setting up demo:", error);
  } finally {
    await connection.end();
  }
}

setupDemo();
