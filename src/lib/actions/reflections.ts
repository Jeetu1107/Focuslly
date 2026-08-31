"use server";

import { eq, desc } from "drizzle-orm";
import { db } from "@/db";
import { reflections } from "@/db/schema";
import { revalidatePath } from "next/cache";
import { uid, todayISO } from "@/lib/utils";

export type Reflection = typeof reflections.$inferSelect;

export async function getReflection(date: string): Promise<Reflection | null> {
  const [r] = await db
    .select()
    .from(reflections)
    .where(eq(reflections.date, date))
    .limit(1);
  return r ?? null;
}

export async function listRecentReflections(limit = 30): Promise<Reflection[]> {
  return db
    .select()
    .from(reflections)
    .orderBy(desc(reflections.date))
    .limit(limit);
}

export async function upsertReflection(input: {
  date?: string;
  rating?: number | null;
  energy?: number | null;
  wins?: string | null;
  struggles?: string | null;
  tomorrowFocus?: string | null;
  gratitude?: string | null;
}): Promise<Reflection> {
  const date = input.date ?? todayISO();
  const existing = await getReflection(date);
  const now = new Date();

  const patch: Record<string, unknown> = { updatedAt: now };
  if (input.rating !== undefined) patch.rating = input.rating;
  if (input.energy !== undefined) patch.energy = input.energy;
  if (input.wins !== undefined) patch.wins = input.wins;
  if (input.struggles !== undefined) patch.struggles = input.struggles;
  if (input.tomorrowFocus !== undefined)
    patch.tomorrowFocus = input.tomorrowFocus;
  if (input.gratitude !== undefined) patch.gratitude = input.gratitude;

  if (existing) {
    const [updated] = await db
      .update(reflections)
      .set(patch)
      .where(eq(reflections.id, existing.id))
      .returning();
    revalidatePath("/reflection");
    revalidatePath("/analytics");
    return updated;
  } else {
    const [created] = await db
      .insert(reflections)
      .values({
        id: uid("ref_"),
        date,
        rating: input.rating ?? null,
        energy: input.energy ?? null,
        wins: input.wins ?? null,
        struggles: input.struggles ?? null,
        tomorrowFocus: input.tomorrowFocus ?? null,
        gratitude: input.gratitude ?? null,
      })
      .returning();
    revalidatePath("/reflection");
    revalidatePath("/analytics");
    return created;
  }
}
