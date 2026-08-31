import { listTasks } from "@/lib/actions/tasks";
import { PlannerView } from "./PlannerView";
import { relativeDay, todayISO } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function PlannerPage() {
  const days: { iso: string; label: string }[] = [];
  for (let i = 0; i < 7; i++) {
    const iso = relativeDay(i);
    const d = new Date(iso);
    const label =
      i === 0
        ? "Today"
        : i === 1
          ? "Tomorrow"
          : d.toLocaleDateString("en", { weekday: "short", month: "short", day: "numeric" });
    days.push({ iso, label });
  }

  const allTasks = await listTasks({});
  const openTasks = allTasks.filter((t) => t.status !== "done");
  const unscheduled = openTasks.filter((t) => !t.scheduledDate);
  const scheduledByDay: Record<string, typeof openTasks> = {};
  days.forEach((d) => {
    scheduledByDay[d.iso] = openTasks.filter(
      (t) => t.scheduledDate === d.iso,
    );
  });

  return (
    <PlannerView
      days={days}
      scheduledByDay={scheduledByDay}
      unscheduled={unscheduled}
    />
  );
}
