"use server";

import { eq, desc, sql, and, gte, lte } from "drizzle-orm";
import { db } from "@/db";
import { pomodoroSessions } from "@/db/schema";
import { revalidatePath } from "next/cache";
import { uid } from "@/lib/utils";

export type PomodoroSession = typeof pomodoroSessions.$inferSelect;

export async function listPomodoros(limit = 100): Promise<PomodoroSession[]> {
  return db
    .select()
    .from(pomodoroSessions)
    .orderBy(desc(pomodoroSessions.startedAt))
    .limit(limit);
}

export async function startPomodoro(input: {
  durationMinutes: number;
  taskId?: string | null;
  taskTitle?: string | null;
}): Promise<PomodoroSession> {
  const id = uid("pom_");
  const [created] = await db
    .insert(pomodoroSessions)
    .values({
      id,
      durationMinutes: input.durationMinutes,
      taskId: input.taskId ?? null,
      taskTitle: input.taskTitle ?? null,
      completed: false,
    })
    .returning();
  revalidatePath("/focus");
  revalidatePath("/analytics");
  return created;
}

export async function completePomodoro(id: string): Promise<void> {
  await db
    .update(pomodoroSessions)
    .set({ completed: true, endedAt: new Date() })
    .where(eq(pomodoroSessions.id, id));
  revalidatePath("/focus");
  revalidatePath("/analytics");
}

export async function cancelPomodoro(id: string): Promise<void> {
  await db.delete(pomodoroSessions).where(eq(pomodoroSessions.id, id));
  revalidatePath("/focus");
}

export async function pomodoroStats(days = 7): Promise<{
  totalSessions: number;
  completedSessions: number;
  totalMinutes: number;
  byDay: { date: string; sessions: number; minutes: number }[];
}> {
  const all = await listPomodoros(500);
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - days);

  const recent = all.filter((s) => new Date(s.startedAt) >= cutoff);
  const completed = recent.filter((s) => s.completed);
  const totalMinutes = completed.reduce((acc, s) => acc + s.durationMinutes, 0);

  const byDayMap: Record<string, { sessions: number; minutes: number }> = {};
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    byDayMap[key] = { sessions: 0, minutes: 0 };
  }
  completed.forEach((s) => {
    const key = new Date(s.startedAt).toISOString().slice(0, 10);
    if (byDayMap[key]) {
      byDayMap[key].sessions += 1;
      byDayMap[key].minutes += s.durationMinutes;
    }
  });

  return {
    totalSessions: recent.length,
    completedSessions: completed.length,
    totalMinutes,
    byDay: Object.entries(byDayMap).map(([date, v]) => ({ date, ...v })),
  };
}
