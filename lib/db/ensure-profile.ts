import { eq } from "drizzle-orm";
import { db } from ".";
import { profiles } from "./schema";

/**
 * Ensures a profile row exists for the given user.
 * Use as a fallback if the database trigger hasn't been set up yet.
 */
export async function ensureProfile(userId: string) {
  const existing = await db.query.profiles.findFirst({
    where: eq(profiles.id, userId),
  });

  if (!existing) {
    await db.insert(profiles).values({ id: userId }).onConflictDoNothing();
  }

  return existing ?? (await db.query.profiles.findFirst({
    where: eq(profiles.id, userId),
  }));
}
