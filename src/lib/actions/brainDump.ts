"use server";

import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { brainDumps, tasks } from "@/db/schema";
import { revalidatePath } from "next/cache";
import { uid } from "@/lib/utils";
import { extractTasksFromText } from "@/lib/extractTasks";

export type BrainDump = typeof brainDumps.$inferSelect;

export async function listBrainDumps(limit = 50): Promise<BrainDump[]> {
  return db
    .select()
    .from(brainDumps)
    .orderBy(desc(brainDumps.createdAt))
    .limit(limit);
}

export async function saveBrainDump(content: string): Promise<BrainDump> {
  const id = uid("bd_");
  const [created] = await db
    .insert(brainDumps)
    .values({ id, content, parsedTasksCount: 0 })
    .returning();
  revalidatePath("/brain-dump");
  return created;
}

export async function deleteBrainDump(id: string): Promise<void> {
  await db.delete(brainDumps).where(eq(brainDumps.id, id));
  revalidatePath("/brain-dump");
}



export async function parseBrainDumpToTasks(id: string): Promise<{
  created: number;
  titles: string[];
}> {
  const [dump] = await db
    .select()
    .from(brainDumps)
    .where(eq(brainDumps.id, id))
    .limit(1);
  if (!dump) return { created: 0, titles: [] };

  const titles = extractTasksFromText(dump.content);
  const rows = titles.map((title, i) => ({
    id: uid("task_"),
    title,
    status: "todo",
    priority: 2,
    orderIndex: i,
  }));

  if (rows.length > 0) {
    await db.insert(tasks).values(rows);
    await db
      .update(brainDumps)
      .set({ parsedTasksCount: rows.length })
      .where(eq(brainDumps.id, id));
  }

  revalidatePath("/");
  return { created: rows.length, titles };
}
