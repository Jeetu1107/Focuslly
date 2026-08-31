import { listIncompleteTasks, countTasks, listTasks } from "@/lib/actions/tasks";
import { TodayView } from "./TodayView";
import { todayISO, formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function TodayPage() {
  const today = todayISO();
  const [scheduled, inbox, counts] = await Promise.all([
    listTasks({ scheduledDate: today }),
    listIncompleteTasks(),
    countTasks(),
  ]);

  const inboxOnly = inbox.filter(
    (t) => t.scheduledDate !== today && t.status !== "done",
  );

  const greeting = (() => {
    const h = new Date().getHours();
    if (h < 5) return "Still up?";
    if (h < 12) return "Good morning";
    if (h < 17) return "Good afternoon";
    if (h < 21) return "Good evening";
    return "Good night";
  })();

  return (
    <TodayView
      greeting={greeting}
      dateLabel={formatDate(new Date())}
      scheduled={scheduled}
      inbox={inboxOnly}
      counts={counts}
    />
  );
}
