"use server";

import { db } from "@/db";
import {
  tasks,
  pomodoroSessions,
  habits,
  habitLogs,
  reflections,
  brainDumps,
  focusSessions,
  settings,
} from "@/db/schema";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";

export type ExportData = {
  version: 1;
  exportedAt: string;
  tasks: (typeof tasks.$inferSelect)[];
  pomodoroSessions: (typeof pomodoroSessions.$inferSelect)[];
  habits: (typeof habits.$inferSelect)[];
  habitLogs: (typeof habitLogs.$inferSelect)[];
  reflections: (typeof reflections.$inferSelect)[];
  brainDumps: (typeof brainDumps.$inferSelect)[];
  focusSessions: (typeof focusSessions.$inferSelect)[];
};

export async function exportAllData(): Promise<ExportData> {
  const [
    allTasks,
    allPoms,
    allHabits,
    allHabitLogs,
    allReflections,
    allBrainDumps,
    allFocus,
  ] = await Promise.all([
    db.select().from(tasks),
    db.select().from(pomodoroSessions),
    db.select().from(habits),
    db.select().from(habitLogs),
    db.select().from(reflections),
    db.select().from(brainDumps),
    db.select().from(focusSessions),
  ]);

  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    tasks: allTasks,
    pomodoroSessions: allPoms,
    habits: allHabits,
    habitLogs: allHabitLogs,
    reflections: allReflections,
    brainDumps: allBrainDumps,
    focusSessions: allFocus,
  };
}

export async function importData(
  payload: ExportData,
  mode: "merge" | "replace" = "merge",
): Promise<{ counts: Record<string, number> }> {
  if (!payload || payload.version !== 1) {
    throw new Error("Invalid export file");
  }

  if (mode === "replace") {
    await db.delete(focusSessions);
    await db.delete(brainDumps);
    await db.delete(reflections);
    await db.delete(habitLogs);
    await db.delete(habits);
    await db.delete(pomodoroSessions);
    await db.delete(tasks);
  }

  const counts: Record<string, number> = {};

  if (payload.tasks?.length) {
    await db.insert(tasks).values(payload.tasks).onConflictDoNothing();
    counts.tasks = payload.tasks.length;
  }
  if (payload.pomodoroSessions?.length) {
    await db
      .insert(pomodoroSessions)
      .values(payload.pomodoroSessions)
      .onConflictDoNothing();
    counts.pomodoroSessions = payload.pomodoroSessions.length;
  }
  if (payload.habits?.length) {
    await db.insert(habits).values(payload.habits).onConflictDoNothing();
    counts.habits = payload.habits.length;
  }
  if (payload.habitLogs?.length) {
    await db.insert(habitLogs).values(payload.habitLogs).onConflictDoNothing();
    counts.habitLogs = payload.habitLogs.length;
  }
  if (payload.reflections?.length) {
    await db
      .insert(reflections)
      .values(payload.reflections)
      .onConflictDoNothing();
    counts.reflections = payload.reflections.length;
  }
  if (payload.brainDumps?.length) {
    await db
      .insert(brainDumps)
      .values(payload.brainDumps)
      .onConflictDoNothing();
    counts.brainDumps = payload.brainDumps.length;
  }
  if (payload.focusSessions?.length) {
    await db
      .insert(focusSessions)
      .values(payload.focusSessions)
      .onConflictDoNothing();
    counts.focusSessions = payload.focusSessions.length;
  }

  revalidatePath("/");
  return { counts };
}

export async function getSetting(key: string): Promise<string | null> {
  const [row] = await db
    .select()
    .from(settings)
    .where(eq(settings.key, key))
    .limit(1);
  return row?.value ?? null;
}

export async function setSetting(key: string, value: string): Promise<void> {
  const existing = await getSetting(key);
  if (existing === null) {
    await db.insert(settings).values({ key, value });
  } else {
    await db
      .update(settings)
      .set({ value, updatedAt: new Date() })
      .where(eq(settings.key, key));
  }
  revalidatePath("/settings");
}
