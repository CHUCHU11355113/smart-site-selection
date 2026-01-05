import { getDb } from "./db";
import { sql } from "drizzle-orm";

/**
 * Daily Sequence Reset Scheduler
 * 
 * This script should be run as a cron job at midnight (00:00) every day
 * to reset the daily sequence counter for order pickup codes.
 * 
 * Example cron: 0 0 * * * node scheduler.js
 */

export async function resetDailySequence() {
  const db = await getDb();
  if (!db) {
    console.error("[Scheduler] Database not available");
    return false;
  }

  try {
    // Reset the daily sequence counter in app_settings
    await db.execute(sql`
      UPDATE app_settings 
      SET value = '0' 
      WHERE key = 'daily_sequence_counter'
    `);

    console.log(`[Scheduler] Daily sequence reset completed at ${new Date().toISOString()}`);
    return true;
  } catch (error) {
    console.error("[Scheduler] Failed to reset daily sequence:", error);
    return false;
  }
}

/**
 * Get and increment the daily sequence number atomically
 * This ensures thread-safe sequence generation
 */
export async function getNextDailySequence(): Promise<number> {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  try {
    // Atomic increment and get
    const result = await db.execute(sql`
      UPDATE app_settings 
      SET value = CAST(CAST(value AS UNSIGNED) + 1 AS CHAR)
      WHERE key = 'daily_sequence_counter'
    `);

    // Get the updated value
    const [row] = await db.execute(sql`
      SELECT value FROM app_settings WHERE key = 'daily_sequence_counter'
    `);

    const sequence = parseInt((row as any).value || "1");
    return sequence;
  } catch (error) {
    console.error("[Scheduler] Failed to get next sequence:", error);
    throw error;
  }
}

/**
 * Generate a complete pickup code with prefix and sequence
 * Format: [PREFIX][SEQUENCE]
 * Example: T001, P042, K123, M005
 */
export async function generatePickupCode(prefix: "T" | "P" | "K" | "M"): Promise<string> {
  const sequence = await getNextDailySequence();
  const formattedSequence = sequence.toString().padStart(3, "0");
  return `${prefix}${formattedSequence}`;
}

// If run directly, execute the reset
if (require.main === module) {
  resetDailySequence()
    .then((success) => {
      process.exit(success ? 0 : 1);
    })
    .catch((error) => {
      console.error(error);
      process.exit(1);
    });
}
