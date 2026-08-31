import { listHabits, getHabitLogsInRange, getHabitStats } from "@/lib/actions/habits";
import { HabitsView } from "./HabitsView";

export const dynamic = "force-dynamic";

export default async function HabitsPage() {
  const [habits, logs, stats] = await Promise.all([
    listHabits(),
    getHabitLogsInRange(30),
    getHabitStats(),
  ]);
  return <HabitsView habits={habits} logs={logs} stats={stats} />;
}
