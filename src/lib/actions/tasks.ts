"use server";

import { eq, desc, and, sql } from "drizzle-orm";
import { db } from "@/db";
import { tasks } from "@/db/schema";
import { revalidatePath } from "next/cache";
import { uid } from "@/lib/utils";

export type Task = typeof tasks.$inferSelect;
export type NewTask = {
  title: string;
  notes?: string | null;
  project?: string | null;
  priority?: number;
  dueDate?: string | null;
  scheduledDate?: string | null;
};

export async function listTasks(filter: {
  status?: string;
  scheduledDate?: string;
  limit?: number;
} = {}): Promise<Task[]> {
  const conditions = [];
  if (filter.status) conditions.push(eq(tasks.status, filter.status));
  if (filter.scheduledDate)
    conditions.push(eq(tasks.scheduledDate, filter.scheduledDate));

  const where = conditions.length > 0 ? and(...conditions) : undefined;

  return db
    .select()
    .from(tasks)
    .where(where)
    .orderBy(desc(tasks.orderIndex), desc(tasks.createdAt))
    .limit(filter.limit ?? 500);
}

export async function listIncompleteTasks(): Promise<Task[]> {
  return db
    .select()
    .from(tasks)
    .where(sql`${tasks.status} != 'done'`)
    .orderBy(desc(tasks.orderIndex), desc(tasks.createdAt))
    .limit(500);
}

export async function createTask(input: NewTask): Promise<Task> {
  const id = uid("task_");
  const [created] = await db
    .insert(tasks)
    .values({
      id,
      title: input.title.trim(),
      notes: input.notes ?? null,
      project: input.project ?? null,
      priority: input.priority ?? 2,
      dueDate: input.dueDate ?? null,
      scheduledDate: input.scheduledDate ?? null,
      status: "todo",
    })
    .returning();
  revalidatePath("/");
  return created;
}

export async function updateTask(
  id: string,
  patch: Partial<NewTask> & { status?: string; completedAt?: Date | null },
): Promise<void> {
  const updates: Record<string, unknown> = {};
  if (patch.title !== undefined) updates.title = patch.title.trim();
  if (patch.notes !== undefined) updates.notes = patch.notes;
  if (patch.project !== undefined) updates.project = patch.project;
  if (patch.priority !== undefined) updates.priority = patch.priority;
  if (patch.dueDate !== undefined) updates.dueDate = patch.dueDate;
  if (patch.scheduledDate !== undefined)
    updates.scheduledDate = patch.scheduledDate;
  if (patch.status !== undefined) updates.status = patch.status;
  if (patch.completedAt !== undefined) updates.completedAt = patch.completedAt;

  if (Object.keys(updates).length === 0) return;
  await db.update(tasks).set(updates).where(eq(tasks.id, id));
  revalidatePath("/");
}

export async function toggleTaskComplete(id: string): Promise<void> {
  const [existing] = await db
    .select()
    .from(tasks)
    .where(eq(tasks.id, id))
    .limit(1);
  if (!existing) return;
  const now = new Date();
  if (existing.status === "done") {
    await db
      .update(tasks)
      .set({ status: "todo", completedAt: null })
      .where(eq(tasks.id, id));
  } else {
    await db
      .update(tasks)
      .set({ status: "done", completedAt: now })
      .where(eq(tasks.id, id));
  }
  revalidatePath("/");
}

export async function deleteTask(id: string): Promise<void> {
  await db.delete(tasks).where(eq(tasks.id, id));
  revalidatePath("/");
}

export async function countTasks(): Promise<{
  total: number;
  done: number;
  open: number;
}> {
  const [stats] = await db
    .select({
      total: sql<number>`count(*)::int`,
      done: sql<number>`count(*) filter (where ${tasks.status} = 'done')::int`,
    })
    .from(tasks);
  return {
    total: stats?.total ?? 0,
    done: stats?.done ?? 0,
    open: (stats?.total ?? 0) - (stats?.done ?? 0),
  };
}
