"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Flame,
  Plus,
  Trash2,
  X,
  Check,
  Trophy,
  Target,
  Calendar,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardBody } from "@/components/ui/Card";
import type { Habit, HabitLog } from "@/lib/actions/habits";
import {
  createHabit,
  deleteHabit,
  toggleHabitLog,
} from "@/lib/actions/habits";
import { cn, todayISO, relativeDay } from "@/lib/utils";
import { useToast } from "@/lib/store";

type Props = {
  habits: Habit[];
  logs: HabitLog[];
  stats: {
    activeHabits: number;
    todayCompletion: number;
    streakDays: number;
    totalLogs: number;
  };
};

const HABIT_ICONS = [
  "💧", "🏃", "📚", "🧘", "💪", "🎯", "✍️", "🌱",
  "☀️", "🌙", "🥗", "💤", "🎨", "🎵", "🧠", "❤️",
];

const HABIT_COLORS = [
  "#f59e0b", "#ef4444", "#10b981", "#3b82f6",
  "#8b5cf6", "#ec4899", "#14b8a6", "#f97316",
];

export function HabitsView({ habits, logs, stats }: Props) {
  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState("");
  const [color, setColor] = useState(HABIT_COLORS[0]);
  const [icon, setIcon] = useState(HABIT_ICONS[0]);
  const toast = useToast((s) => s.push);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    await createHabit({ name, color, icon });
    setName("");
    setColor(HABIT_COLORS[0]);
    setIcon(HABIT_ICONS[0]);
    setShowCreate(false);
    toast("Habit created", "success");
  }

  async function handleDelete(id: string) {
    await deleteHabit(id);
    toast("Habit deleted");
  }

  // Build 14-day grid
  const days: string[] = [];
  for (let i = 13; i >= 0; i--) {
    days.push(relativeDay(-i));
  }

  const logSet = new Set(logs.map((l) => `${l.habitId}_${l.date}`));

  return (
    <div className="max-w-5xl mx-auto px-6 py-10 animate-fade-in">
      <header className="mb-8 flex items-start justify-between flex-wrap gap-4">
        <div>
          <div className="flex items-center gap-2 text-accent text-sm mb-3">
            <Flame className="w-4 h-4" />
            <span>Habits</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-light tracking-tight">
            Daily habits
          </h1>
          <p className="text-text-muted mt-2">
            Small actions, compounded over time.
          </p>
        </div>
        <Button onClick={() => setShowCreate(true)} size="md">
          <Plus className="w-4 h-4" />
          New habit
        </Button>
      </header>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
        <StatCard
          icon={<Target className="w-4 h-4" />}
          label="Active"
          value={stats.activeHabits}
        />
        <StatCard
          icon={<Check className="w-4 h-4" />}
          label="Today"
          value={`${stats.todayCompletion}%`}
        />
        <StatCard
          icon={<Flame className="w-4 h-4" />}
          label="Streak"
          value={`${stats.streakDays}d`}
          accent
        />
        <StatCard
          icon={<Calendar className="w-4 h-4" />}
          label="Total logs"
          value={stats.totalLogs}
        />
      </div>

      <AnimatePresence>
        {showCreate && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            <Card className="mb-6 border-accent/30">
              <CardBody>
                <form onSubmit={handleCreate} className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="text-sm font-medium">Create new habit</div>
                    <button
                      type="button"
                      onClick={() => setShowCreate(false)}
                      className="text-text-dim hover:text-text"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <input
                    autoFocus
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Drink 2L water, Meditate 10 min..."
                    className="w-full h-11 px-3.5 rounded-lg bg-bg-subtle border border-border text-sm focus:border-accent outline-none"
                  />
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-text-dim mb-2">
                      Icon
                    </div>
                    <div className="flex gap-1 flex-wrap">
                      {HABIT_ICONS.map((i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => setIcon(i)}
                          className={cn(
                            "w-9 h-9 rounded-lg text-lg flex items-center justify-center border transition-all",
                            icon === i
                              ? "border-accent bg-accent/10 scale-110"
                              : "border-border hover:border-border-strong",
                          )}
                        >
                          {i}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-text-dim mb-2">
                      Color
                    </div>
                    <div className="flex gap-2">
                      {HABIT_COLORS.map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => setColor(c)}
                          className={cn(
                            "w-8 h-8 rounded-full transition-all border-2",
                            color === c
                              ? "border-white scale-110"
                              : "border-transparent",
                          )}
                          style={{ backgroundColor: c }}
                        />
                      ))}
                    </div>
                  </div>
                  <div className="flex justify-end">
                    <Button type="submit" disabled={!name.trim()}>
                      Create habit
                    </Button>
                  </div>
                </form>
              </CardBody>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {habits.length === 0 ? (
        <Card>
          <CardBody>
            <div className="flex flex-col items-center py-12 text-center">
              <div className="w-14 h-14 rounded-full bg-accent/10 flex items-center justify-center mb-4">
                <Trophy className="w-6 h-6 text-accent" />
              </div>
              <div className="text-sm font-medium mb-1">
                Build your foundation
              </div>
              <div className="text-xs text-text-muted max-w-sm mb-4">
                Habits are the compound interest of self-improvement. Start with
                one or two small daily habits.
              </div>
              <Button onClick={() => setShowCreate(true)}>
                <Plus className="w-4 h-4" />
                Create your first habit
              </Button>
            </div>
          </CardBody>
        </Card>
      ) : (
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px]">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left text-xs font-medium text-text-muted uppercase tracking-wider p-4 sticky left-0 bg-surface/60">
                    Habit
                  </th>
                  {days.map((d) => (
                    <th
                      key={d}
                      className="text-center text-[10px] font-medium text-text-dim p-2 min-w-[36px]"
                    >
                      <div>
                        {new Date(d).toLocaleDateString("en", {
                          weekday: "narrow",
                        })}
                      </div>
                      <div className="text-text-dim/50">
                        {new Date(d).getDate()}
                      </div>
                    </th>
                  ))}
                  <th className="p-2 w-8"></th>
                </tr>
              </thead>
              <tbody>
                {habits.map((h) => {
                  const todayKey = todayISO();
                  const doneToday = logSet.has(`${h.id}_${todayKey}`);
                  return (
                    <tr
                      key={h.id}
                      className="border-b border-border/50 last:border-0 hover:bg-surface-hover/30"
                    >
                      <td className="p-4 sticky left-0 bg-surface/60">
                        <div className="flex items-center gap-2.5">
                          <div
                            className="w-8 h-8 rounded-lg flex items-center justify-center text-base shrink-0"
                            style={{ backgroundColor: h.color + "20" }}
                          >
                            {h.icon}
                          </div>
                          <div className="min-w-0">
                            <div className="text-sm font-medium truncate">
                              {h.name}
                            </div>
                            {doneToday && (
                              <div className="text-[10px] text-success flex items-center gap-1">
                                <Check className="w-2.5 h-2.5" />
                                Done today
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      {days.map((d) => {
                        const logged = logSet.has(`${h.id}_${d}`);
                        const isToday = d === todayKey;
                        return (
                          <td key={d} className="p-2 text-center">
                            <button
                              onClick={() => toggleHabitLog(h.id, d)}
                              className={cn(
                                "w-7 h-7 rounded-md transition-all mx-auto flex items-center justify-center",
                                logged
                                  ? "text-bg scale-100"
                                  : isToday
                                    ? "bg-surface-hover border border-border-strong hover:border-accent"
                                    : "bg-bg-subtle border border-border hover:border-border-strong",
                              )}
                              style={logged ? { backgroundColor: h.color } : {}}
                              aria-label={`Toggle ${h.name} for ${d}`}
                            >
                              {logged && <Check className="w-3.5 h-3.5" strokeWidth={3} />}
                            </button>
                          </td>
                        );
                      })}
                      <td className="p-2">
                        <button
                          onClick={() => handleDelete(h.id)}
                          className="p-1.5 rounded hover:bg-danger/10 text-text-dim hover:text-danger"
                          aria-label="Delete habit"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}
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
        className={cn(
          "flex items-center gap-1.5 text-xs mb-2",
          accent ? "text-accent" : "text-text-dim",
        )}
      >
        {icon}
        <span className="uppercase tracking-wider">{label}</span>
      </div>
      <div className="text-2xl font-light tabular-nums">{value}</div>
    </div>
  );
}
