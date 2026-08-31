import { pomodoroStats, listPomodoros } from "@/lib/actions/pomodoro";
import { listIncompleteTasks } from "@/lib/actions/tasks";
import { FocusView } from "./FocusView";

export const dynamic = "force-dynamic";

export default async function FocusPage() {
  const [stats, sessions, tasks] = await Promise.all([
    pomodoroStats(7),
    listPomodoros(20),
    listIncompleteTasks(),
  ]);
  return <FocusView stats={stats} recentSessions={sessions} tasks={tasks} />;
}
