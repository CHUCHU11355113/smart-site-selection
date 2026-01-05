import { drizzle } from 'drizzle-orm/mysql2';
import { sql } from 'drizzle-orm';

const db = drizzle(process.env.DATABASE_URL);

// Update product sizes - divide by 10
await db.execute(sql`UPDATE product_sizes SET price = CAST(CAST(price AS DECIMAL(10,2)) / 10 AS CHAR)`);

// Update specification options - divide by 10  
await db.execute(sql`UPDATE specification_options SET price_modifier = CAST(CAST(price_modifier AS DECIMAL(10,2)) / 10 AS CHAR)`);

console.log('✅ Prices updated successfully');
console.log('Medium cups: ¥280 → ¥28');
console.log('Large cups: ¥320 → ¥32');
console.log('Toppings: ¥30 → ¥3');
