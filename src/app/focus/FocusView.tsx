"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  Play,
  Pause,
  RotateCcw,
  Coffee,
  Timer,
  Flame,
  Zap,
  Brain,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardBody } from "@/components/ui/Card";
import {
  startPomodoro,
  completePomodoro,
  cancelPomodoro,
  type PomodoroSession,
} from "@/lib/actions/pomodoro";
import type { Task } from "@/lib/actions/tasks";
import { cn, formatTimer } from "@/lib/utils";
import { useToast, useFocusMode } from "@/lib/store";

type Mode = "focus" | "short" | "long";

const MODES: Record<Mode, { label: string; minutes: number; icon: React.ReactNode }> = {
  focus: { label: "Focus", minutes: 25, icon: <Flame className="w-4 h-4" /> },
  short: { label: "Short break", minutes: 5, icon: <Coffee className="w-4 h-4" /> },
  long: { label: "Long break", minutes: 15, icon: <Brain className="w-4 h-4" /> },
};

type Props = {
  stats: Awaited<ReturnType<typeof import("@/lib/actions/pomodoro").pomodoroStats>>;
  recentSessions: PomodoroSession[];
  tasks: Task[];
};

export function FocusView({ stats, recentSessions, tasks }: Props) {
  const [mode, setMode] = useState<Mode>("focus");
  const [secondsLeft, setSecondsLeft] = useState(MODES.focus.minutes * 60);
  const [running, setRunning] = useState(false);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [selectedTaskId, setSelectedTaskId] = useState<string>("");
  const intervalRef = useRef<number | null>(null);
  const toast = useToast((s) => s.push);
  const setFocusMode = useFocusMode((s) => s.setFocusMode);

  useEffect(() => {
    setSecondsLeft(MODES[mode].minutes * 60);
  }, [mode]);

  useEffect(() => {
    if (!running) return;
    intervalRef.current = window.setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          window.clearInterval(intervalRef.current!);
          handleComplete();
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => {
      if (intervalRef.current) window.clearInterval(intervalRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);

  async function handleStart() {
    const selectedTask = tasks.find((t) => t.id === selectedTaskId);
    const session = await startPomodoro({
      durationMinutes: MODES[mode].minutes,
      taskId: selectedTask?.id ?? null,
      taskTitle: selectedTask?.title ?? null,
    });
    setActiveSessionId(session.id);
    setRunning(true);
    if (mode === "focus") {
      setFocusMode(true, selectedTask?.title ?? null);
    }
  }

  async function handlePause() {
    setRunning(false);
  }

  async function handleReset() {
    setRunning(false);
    if (activeSessionId) {
      await cancelPomodoro(activeSessionId);
      setActiveSessionId(null);
    }
    setSecondsLeft(MODES[mode].minutes * 60);
    setFocusMode(false);
  }

  async function handleComplete() {
    if (activeSessionId) {
      await completePomodoro(activeSessionId);
      setActiveSessionId(null);
    }
    setRunning(false);
    setFocusMode(false);
    toast(
      mode === "focus"
        ? "Focus session complete!"
        : "Break complete — back to work?",
      "success",
    );
  }

  const progress =
    1 - secondsLeft / (MODES[mode].minutes * 60);
  const circumference = 2 * Math.PI * 120;
  const strokeDashoffset = circumference * (1 - progress);

  const selectedTask = tasks.find((t) => t.id === selectedTaskId);

  return (
    <div className="max-w-5xl mx-auto px-6 py-10 animate-fade-in">
      <header className="mb-10">
        <div className="flex items-center gap-2 text-accent text-sm mb-3">
          <Timer className="w-4 h-4" />
          <span>Focus</span>
        </div>
        <h1 className="text-3xl md:text-4xl font-light tracking-tight">
          Pomodoro timer
        </h1>
        <p className="text-text-muted mt-2">
          Work in focused bursts. Take deliberate breaks.
        </p>
      </header>

      <div className="grid md:grid-cols-5 gap-6">
        <div className="md:col-span-3">
          <Card>
            <CardBody>
              <div className="flex justify-center gap-2 mb-8">
                {(Object.keys(MODES) as Mode[]).map((m) => (
                  <button
                    key={m}
                    onClick={() => !running && setMode(m)}
                    disabled={running}
                    className={cn(
                      "px-4 py-2 text-xs rounded-lg border transition-colors flex items-center gap-2",
                      mode === m
                        ? "bg-accent/10 border-accent/40 text-accent"
                        : "bg-bg-subtle border-border text-text-muted hover:text-text disabled:opacity-50",
                    )}
                  >
                    {MODES[m].icon}
                    {MODES[m].label}
                    <span className="text-text-dim">· {MODES[m].minutes}m</span>
                  </button>
                ))}
              </div>

              <div className="flex justify-center mb-6">
                <div className="relative w-64 h-64">
                  <svg
                    className="w-full h-full -rotate-90"
                    viewBox="0 0 260 260"
                  >
                    <circle
                      cx="130"
                      cy="130"
                      r="120"
                      stroke="#1f252d"
                      strokeWidth="6"
                      fill="none"
                    />
                    <motion.circle
                      cx="130"
                      cy="130"
                      r="120"
                      stroke="#f59e0b"
                      strokeWidth="6"
                      fill="none"
                      strokeLinecap="round"
                      strokeDasharray={circumference}
                      animate={{ strokeDashoffset }}
                      transition={{ duration: 0.5 }}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <div className="text-6xl font-light tabular-nums tracking-tight">
                      {formatTimer(secondsLeft)}
                    </div>
                    <div className="text-xs uppercase tracking-[0.3em] text-text-dim mt-2">
                      {MODES[mode].label}
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex justify-center gap-3">
                {!running ? (
                  <Button
                    onClick={handleStart}
                    size="lg"
                    className="min-w-[120px]"
                  >
                    <Play className="w-4 h-4" fill="currentColor" />
                    Start
                  </Button>
                ) : (
                  <Button
                    onClick={handlePause}
                    variant="secondary"
                    size="lg"
                    className="min-w-[120px]"
                  >
                    <Pause className="w-4 h-4" fill="currentColor" />
                    Pause
                  </Button>
                )}
                <Button
                  onClick={handleReset}
                  variant="ghost"
                  size="icon"
                  aria-label="Reset"
                >
                  <RotateCcw className="w-4 h-4" />
                </Button>
              </div>

              <div className="mt-8 pt-6 border-t border-border">
                <label className="text-xs uppercase tracking-wider text-text-dim block mb-2">
                  Working on (optional)
                </label>
                <select
                  value={selectedTaskId}
                  onChange={(e) => setSelectedTaskId(e.target.value)}
                  disabled={running}
                  className="w-full h-10 px-3 rounded-lg bg-bg-subtle border border-border text-sm focus:border-accent outline-none disabled:opacity-50"
                >
                  <option value="">— No specific task —</option>
                  {tasks.slice(0, 30).map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.title}
                    </option>
                  ))}
                </select>
              </div>
            </CardBody>
          </Card>
        </div>

        <div className="md:col-span-2 space-y-4">
          <Card>
            <CardBody>
              <div className="flex items-center gap-2 text-accent text-xs uppercase tracking-wider mb-4">
                <Zap className="w-3.5 h-3.5" />
                This week
              </div>
              <div className="grid grid-cols-3 gap-3 text-center">
                <StatBox label="Sessions" value={stats.completedSessions} />
                <StatBox
                  label="Minutes"
                  value={stats.totalMinutes}
                />
                <StatBox
                  label="Hours"
                  value={(stats.totalMinutes / 60).toFixed(1)}
                />
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardBody>
              <div className="text-xs uppercase tracking-wider text-text-dim mb-3">
                Last 7 days
              </div>
              <div className="flex items-end justify-between gap-1 h-20">
                {stats.byDay.map((d) => {
                  const max = Math.max(...stats.byDay.map((x) => x.sessions), 1);
                  const h = (d.sessions / max) * 100;
                  return (
                    <div
                      key={d.date}
                      className="flex-1 flex flex-col items-center gap-1"
                    >
                      <div
                        className="w-full rounded-t bg-accent/80"
                        style={{ height: `${Math.max(h, 4)}%` }}
                      />
                      <div className="text-[10px] text-text-dim">
                        {new Date(d.date).toLocaleDateString("en", {
                          weekday: "narrow",
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardBody>
              <div className="text-xs uppercase tracking-wider text-text-dim mb-3">
                Recent sessions
              </div>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {recentSessions.length === 0 ? (
                  <div className="text-xs text-text-dim text-center py-4">
                    No sessions yet
                  </div>
                ) : (
                  recentSessions.map((s) => (
                    <div
                      key={s.id}
                      className="flex items-center justify-between text-xs py-1.5 border-b border-border/50 last:border-0"
                    >
                      <div className="flex-1 min-w-0">
                        <div className="truncate">
                          {s.taskTitle ?? "Focus session"}
                        </div>
                        <div className="text-text-dim text-[10px]">
                          {new Date(s.startedAt).toLocaleString("en", {
                            month: "short",
                            day: "numeric",
                            hour: "numeric",
                            minute: "2-digit",
                          })}
                        </div>
                      </div>
                      <div
                        className={cn(
                          "text-[10px] px-2 py-0.5 rounded",
                          s.completed
                            ? "bg-success/10 text-success"
                            : "bg-danger/10 text-danger",
                        )}
                      >
                        {s.completed ? `${s.durationMinutes}m` : "canceled"}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  );
}

function StatBox({ label, value }: { label: string; value: string | number }) {
  return (
    <div>
      <div className="text-2xl font-light tabular-nums">{value}</div>
      <div className="text-[10px] uppercase tracking-wider text-text-dim mt-1">
        {label}
      </div>
    </div>
  );
}
