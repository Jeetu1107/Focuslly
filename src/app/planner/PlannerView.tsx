"use client";

import { motion } from "framer-motion";
import { Sparkles, CalendarDays, Inbox } from "lucide-react";
import { Card, CardBody } from "@/components/ui/Card";
import { TaskItem } from "@/components/tasks/TaskItem";
import { AddTaskForm } from "@/components/tasks/AddTaskForm";
import type { Task } from "@/lib/actions/tasks";
import { cn } from "@/lib/utils";

type Props = {
  days: { iso: string; label: string }[];
  scheduledByDay: Record<string, Task[]>;
  unscheduled: Task[];
};

export function PlannerView({ days, scheduledByDay, unscheduled }: Props) {
  return (
    <div className="max-w-5xl mx-auto px-6 py-10 animate-fade-in">
      <header className="mb-8">
        <div className="flex items-center gap-2 text-accent text-sm mb-3">
          <Sparkles className="w-4 h-4" />
          <span>Planner</span>
        </div>
        <h1 className="text-3xl md:text-4xl font-light tracking-tight">
          Weekly planner
        </h1>
        <p className="text-text-muted mt-2">
          Schedule your open tasks across the next 7 days.
        </p>
      </header>

      <div className="grid md:grid-cols-3 gap-4">
        <div className="md:col-span-2 space-y-4">
          {days.map((day) => {
            const tasks = scheduledByDay[day.iso] ?? [];
            const isToday = day.iso === new Date().toISOString().slice(0, 10);
            return (
              <Card
                key={day.iso}
                className={cn(isToday && "border-accent/40")}
              >
                <CardBody className="p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <CalendarDays
                        className={cn(
                          "w-4 h-4",
                          isToday ? "text-accent" : "text-text-muted",
                        )}
                      />
                      <span className="text-sm font-medium">{day.label}</span>
                      <span className="text-xs text-text-dim tabular-nums">
                        ({tasks.length})
                      </span>
                    </div>
                    <div className="text-[11px] text-text-dim font-mono">
                      {day.iso}
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    {tasks.length === 0 ? (
                      <div className="text-xs text-text-dim italic py-2 text-center">
                        No tasks scheduled
                      </div>
                    ) : (
                      tasks.map((t) => <TaskItem key={t.id} task={t} />)
                    )}
                  </div>
                  <div className="mt-3">
                    <AddTaskForm
                      defaultScheduledDate={day.iso}
                      placeholder={`Add to ${day.label.toLowerCase()}...`}
                    />
                  </div>
                </CardBody>
              </Card>
            );
          })}
        </div>

        <div>
          <Card className="sticky top-6">
            <CardBody>
              <div className="flex items-center gap-2 mb-3">
                <Inbox className="w-4 h-4 text-text-muted" />
                <span className="text-sm font-medium">Unscheduled</span>
                <span className="text-xs text-text-dim tabular-nums">
                  ({unscheduled.length})
                </span>
              </div>
              <div className="space-y-1.5 max-h-[70vh] overflow-y-auto">
                {unscheduled.length === 0 ? (
                  <div className="text-xs text-text-dim italic py-4 text-center">
                    All tasks are scheduled
                  </div>
                ) : (
                  unscheduled.slice(0, 30).map((t) => (
                    <TaskItem key={t.id} task={t} />
                  ))
                )}
                {unscheduled.length > 30 && (
                  <div className="text-xs text-text-dim text-center pt-2">
                    + {unscheduled.length - 30} more
                  </div>
                )}
              </div>
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  );
}
