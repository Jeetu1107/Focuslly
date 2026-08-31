"use server";

import { db } from "@/db";
import { tasks, pomodoroSessions, habitLogs, reflections } from "@/db/schema";
import { desc } from "drizzle-orm";

export async function getAnalyticsData(days = 30) {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - days);

  const [allTasks, allPoms, allHabitLogs, allReflections] = await Promise.all([
    db.select().from(tasks).orderBy(desc(tasks.createdAt)).limit(2000),
    db
      .select()
      .from(pomodoroSessions)
      .orderBy(desc(pomodoroSessions.startedAt))
      .limit(2000),
    db.select().from(habitLogs).limit(10000),
    db.select().from(reflections).orderBy(desc(reflections.date)).limit(200),
  ]);

  // Tasks by day (completed)
  const tasksByDay: Record<string, number> = {};
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    tasksByDay[d.toISOString().slice(0, 10)] = 0;
  }
  allTasks.forEach((t) => {
    if (t.completedAt) {
      const key = new Date(t.completedAt).toISOString().slice(0, 10);
      if (tasksByDay[key] !== undefined) tasksByDay[key]++;
    }
  });

  // Focus minutes by day
  const focusByDay: Record<string, number> = {};
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    focusByDay[d.toISOString().slice(0, 10)] = 0;
  }
  allPoms.forEach((p) => {
    if (p.completed) {
      const key = new Date(p.startedAt).toISOString().slice(0, 10);
      if (focusByDay[key] !== undefined) focusByDay[key] += p.durationMinutes;
    }
  });

  // Habit completion rate
  const habitCompletion: Record<string, number> = {};
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const dayLogs = allHabitLogs.filter((l) => l.date === key);
    habitCompletion[key] = new Set(dayLogs.map((l) => l.habitId)).size;
  }

  // Reflection ratings
  const reflectionRatings = allReflections
    .filter((r) => r.rating !== null)
    .map((r) => ({
      date: r.date,
      rating: r.rating!,
      energy: r.energy,
    }))
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-days);

  // Productivity score (composite)
  const totalTasksCompleted = Object.values(tasksByDay).reduce(
    (a, b) => a + b,
    0,
  );
  const totalFocusMinutes = Object.values(focusByDay).reduce(
    (a, b) => a + b,
    0,
  );
  const avgReflectionRating =
    reflectionRatings.length > 0
      ? reflectionRatings.reduce((a, b) => a + b.rating, 0) /
        reflectionRatings.length
      : 0;

  return {
    tasksByDay: Object.entries(tasksByDay).map(([date, count]) => ({
      date,
      count,
    })),
    focusByDay: Object.entries(focusByDay).map(([date, minutes]) => ({
      date,
      minutes,
    })),
    habitCompletion: Object.entries(habitCompletion).map(([date, count]) => ({
      date,
      count,
    })),
    reflectionRatings,
    summary: {
      totalTasksCompleted,
      totalFocusMinutes,
      totalFocusHours: +(totalFocusMinutes / 60).toFixed(1),
      avgReflectionRating: +avgReflectionRating.toFixed(2),
      avgTasksPerDay: +(totalTasksCompleted / days).toFixed(1),
    },
  };
}
