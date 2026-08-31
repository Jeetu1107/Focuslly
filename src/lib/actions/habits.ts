"use server";

import { eq, desc, and, sql } from "drizzle-orm";
import { db } from "@/db";
import { habits, habitLogs } from "@/db/schema";
import { revalidatePath } from "next/cache";
import { uid } from "@/lib/utils";

export type Habit = typeof habits.$inferSelect;
export type HabitLog = typeof habitLogs.$inferSelect;

export async function listHabits(): Promise<Habit[]> {
  return db
    .select()
    .from(habits)
    .where(sql`${habits.archivedAt} is null`)
    .orderBy(desc(habits.createdAt));
}

export async function createHabit(input: {
  name: string;
  color?: string;
  icon?: string;
  frequency?: string;
  target?: number;
}): Promise<Habit> {
  const id = uid("hab_");
  const [created] = await db
    .insert(habits)
    .values({
      id,
      name: input.name.trim(),
      color: input.color ?? "#f59e0b",
      icon: input.icon ?? "star",
      frequency: input.frequency ?? "daily",
      target: input.target ?? 1,
    })
    .returning();
  revalidatePath("/habits");
  return created;
}

export async function deleteHabit(id: string): Promise<void> {
  await db.delete(habits).where(eq(habits.id, id));
  revalidatePath("/habits");
}

export async function toggleHabitLog(
  habitId: string,
  date: string,
): Promise<void> {
  const existing = await db
    .select()
    .from(habitLogs)
    .where(and(eq(habitLogs.habitId, habitId), eq(habitLogs.date, date)))
    .limit(1);

  if (existing.length > 0) {
    await db.delete(habitLogs).where(eq(habitLogs.id, existing[0].id));
  } else {
    await db.insert(habitLogs).values({
      id: uid("hl_"),
      habitId,
      date,
      count: 1,
    });
  }
  revalidatePath("/habits");
}

export async function getHabitLogsInRange(
  days: number,
): Promise<HabitLog[]> {
  const all = await db.select().from(habitLogs).limit(5000);
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - days);
  const cutoffStr = cutoff.toISOString().slice(0, 10);
  return all.filter((l) => l.date >= cutoffStr);
}

export async function getHabitStats(): Promise<{
  activeHabits: number;
  todayCompletion: number;
  streakDays: number;
  totalLogs: number;
}> {
  const allHabits = await listHabits();
  const allLogs = await db.select().from(habitLogs).limit(5000);
  const today = new Date().toISOString().slice(0, 10);

  const todayLogs = allLogs.filter((l) => l.date === today);
  const todayUniqueHabits = new Set(todayLogs.map((l) => l.habitId));
  const todayCompletion =
    allHabits.length > 0
      ? Math.round(
          (todayUniqueHabits.size / allHabits.length) * 100,
        )
      : 0;

  // Compute current streak (consecutive days with 100% completion)
  let streak = 0;
  for (let i = 1; i < 365; i++) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const dayLogs = allLogs.filter((l) => l.date === key);
    const unique = new Set(dayLogs.map((l) => l.habitId));
    if (unique.size >= allHabits.length && allHabits.length > 0) {
      streak++;
    } else {
      break;
    }
  }

  return {
    activeHabits: allHabits.length,
    todayCompletion,
    streakDays: streak,
    totalLogs: allLogs.length,
  };
}
