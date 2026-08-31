import { listTasks } from "@/lib/actions/tasks";
import { TasksView } from "./TasksView";

export const dynamic = "force-dynamic";

export default async function TasksPage() {
  const all = await listTasks({});
  const open = all.filter((t) => t.status !== "done");
  const done = all.filter((t) => t.status === "done");
  return <TasksView open={open} done={done} />;
}
