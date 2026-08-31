"use client";

import { motion } from "framer-motion";
import { AnimatePresence } from "framer-motion";
import {
  Sun,
  Inbox,
  CalendarDays,
  Flame,
  CheckCircle2,
  ListTodo,
} from "lucide-react";
import type { Task } from "@/lib/actions/tasks";
import { TaskItem } from "@/components/tasks/TaskItem";
import { AddTaskForm } from "@/components/tasks/AddTaskForm";
import { todayISO } from "@/lib/utils";
import Link from "next/link";

type Props = {
  greeting: string;
  dateLabel: string;
  scheduled: Task[];
  inbox: Task[];
  counts: { total: number; done: number; open: number };
};

export function TodayView({ greeting, dateLabel, scheduled, inbox, counts }: Props) {
  const today = todayISO();
  const completionRate =
    counts.total > 0 ? Math.round((counts.done / counts.total) * 100) : 0;

  return (
    <div className="max-w-3xl mx-auto px-6 py-10 md:py-16 animate-fade-in">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex items-center gap-2 text-accent text-sm mb-3">
          <Sun className="w-4 h-4" />
          <span>{dateLabel}</span>
        </div>
        <h1 className="text-4xl md:text-5xl font-light tracking-tight mb-2">
          {greeting}.
        </h1>
        <p className="text-text-muted text-base mb-8">
          Let's make today count.
        </p>
      </motion.div>

      <div className="grid grid-cols-3 gap-3 mb-10">
        <StatCard
          icon={<ListTodo className="w-4 h-4" />}
          label="Open"
          value={counts.open}
          accent={false}
        />
        <StatCard
          icon={<CheckCircle2 className="w-4 h-4" />}
          label="Completed"
          value={counts.done}
          accent={false}
        />
        <StatCard
          icon={<Flame className="w-4 h-4" />}
          label="Streak"
          value={`${completionRate}%`}
          accent
        />
      </div>

      <section className="mb-10">
        <SectionHeader
          icon={<CalendarDays className="w-4 h-4" />}
          title="Scheduled for today"
          count={scheduled.length}
        />
        <div className="space-y-2 mb-4">
          <AnimatePresence mode="popLayout">
            {scheduled.length === 0 ? (
              <EmptyState
                icon={<CalendarDays className="w-5 h-5" />}
                title="Nothing scheduled"
                message="Add a task below or pick from your inbox."
              />
            ) : (
              scheduled.map((t) => <TaskItem key={t.id} task={t} />)
            )}
          </AnimatePresence>
        </div>
        <AddTaskForm
          defaultScheduledDate={today}
          placeholder="Add to today..."
        />
      </section>

      <section className="mb-10">
        <SectionHeader
          icon={<Inbox className="w-4 h-4" />}
          title="Inbox"
          count={inbox.length}
          action={
            inbox.length > 0 ? (
              <Link
                href="/tasks"
                className="text-xs text-text-dim hover:text-accent"
              >
                View all →
              </Link>
            ) : null
          }
        />
        <div className="space-y-2 mb-4">
          <AnimatePresence mode="popLayout">
            {inbox.length === 0 ? (
              <EmptyState
                icon={<Inbox className="w-5 h-5" />}
                title="Inbox zero"
                message="All your tasks are scheduled or done."
              />
            ) : (
              inbox.slice(0, 8).map((t) => <TaskItem key={t.id} task={t} />)
            )}
          </AnimatePresence>
          {inbox.length > 8 && (
            <Link
              href="/tasks"
              className="block text-center text-sm text-text-muted hover:text-accent py-2"
            >
              + {inbox.length - 8} more in inbox
            </Link>
          )}
        </div>
        <AddTaskForm placeholder="Capture a thought..." />
      </section>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  accent,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  accent?: boolean;
}) {
  return (
    <div className="rounded-xl border border-border bg-surface/40 p-4">
      <div
        className={`flex items-center gap-1.5 text-xs mb-2 ${accent ? "text-accent" : "text-text-dim"}`}
      >
        {icon}
        <span className="uppercase tracking-wider">{label}</span>
      </div>
      <div className="text-2xl font-light tabular-nums">{value}</div>
    </div>
  );
}

function SectionHeader({
  icon,
  title,
  count,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  count: number;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between mb-3">
      <div className="flex items-center gap-2 text-text-muted">
        {icon}
        <h2 className="text-sm font-medium uppercase tracking-wider">
          {title}
        </h2>
        <span className="text-xs text-text-dim tabular-nums">({count})</span>
      </div>
      {action}
    </div>
  );
}

function EmptyState({
  icon,
  title,
  message,
}: {
  icon: React.ReactNode;
  title: string;
  message: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex flex-col items-center justify-center py-10 text-center"
    >
      <div className="w-12 h-12 rounded-full bg-surface flex items-center justify-center text-text-dim mb-3">
        {icon}
      </div>
      <div className="text-sm font-medium text-text mb-1">{title}</div>
      <div className="text-xs text-text-muted max-w-xs">{message}</div>
    </motion.div>
  );
}
