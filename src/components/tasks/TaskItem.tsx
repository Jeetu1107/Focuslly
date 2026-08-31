"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Trash2, ChevronDown, Calendar, Flag, MoreHorizontal } from "lucide-react";
import type { Task } from "@/lib/actions/tasks";
import { toggleTaskComplete, deleteTask, updateTask } from "@/lib/actions/tasks";
import { cn, formatShortDate } from "@/lib/utils";
import { useToast } from "@/lib/store";

const priorityLabels = { 1: "Low", 2: "Med", 3: "High" } as const;
const priorityColors = {
  1: "text-text-dim",
  2: "text-info",
  3: "text-danger",
} as const;

export function TaskItem({ task }: { task: Task }) {
  const [expanded, setExpanded] = useState(false);
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(task.title);
  const [notes, setNotes] = useState(task.notes ?? "");
  const toast = useToast((s) => s.push);

  const done = task.status === "done";

  async function handleToggle() {
    await toggleTaskComplete(task.id);
    if (!done) toast("Task completed", "success");
  }

  async function handleDelete() {
    await deleteTask(task.id);
    toast("Task deleted");
  }

  async function handleSave() {
    await updateTask(task.id, { title, notes: notes || null });
    setEditing(false);
  }

  async function handleSchedule(date: string | null) {
    await updateTask(task.id, { scheduledDate: date });
    toast(date ? "Scheduled for " + date : "Unscheduled");
  }

  async function handlePriority(p: number) {
    await updateTask(task.id, { priority: p });
  }

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className={cn(
        "group border border-border rounded-lg bg-bg-subtle/40 hover:bg-bg-subtle transition-colors",
        done && "opacity-50",
      )}
    >
      <div className="flex items-start gap-3 p-3">
        <input
          type="checkbox"
          checked={done}
          onChange={handleToggle}
          className="mt-0.5"
          aria-label="Toggle complete"
        />

        <div className="flex-1 min-w-0">
          {editing ? (
            <input
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onBlur={handleSave}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSave();
                if (e.key === "Escape") {
                  setTitle(task.title);
                  setEditing(false);
                }
              }}
              className="w-full bg-transparent text-sm outline-none border-b border-accent pb-0.5"
            />
          ) : (
            <div
              onDoubleClick={() => setEditing(true)}
              className={cn(
                "text-sm leading-relaxed cursor-text",
                done && "line-through text-text-muted",
              )}
            >
              {task.title}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2 mt-1.5">
            {task.project && (
              <span className="text-[11px] px-2 py-0.5 rounded-full bg-accent/10 text-accent border border-accent/20">
                {task.project}
              </span>
            )}
            {task.priority === 3 && (
              <span className="flex items-center gap-1 text-[11px] text-danger">
                <Flag className="w-3 h-3" strokeWidth={2.5} />
                High
              </span>
            )}
            {task.dueDate && (
              <span className="flex items-center gap-1 text-[11px] text-text-dim">
                <Calendar className="w-3 h-3" />
                {formatShortDate(task.dueDate)}
              </span>
            )}
          </div>

          <AnimatePresence initial={false}>
            {expanded && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                {editing ? (
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    onBlur={handleSave}
                    placeholder="Add notes..."
                    className="w-full mt-3 bg-transparent text-sm text-text-muted outline-none resize-none min-h-[60px] border-b border-border pb-2"
                  />
                ) : (
                  <div className="mt-3 text-sm text-text-muted whitespace-pre-wrap">
                    {task.notes || (
                      <span className="text-text-dim italic">No notes</span>
                    )}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => setExpanded((v) => !v)}
            className="p-1.5 rounded hover:bg-surface-hover text-text-dim hover:text-text"
            aria-label="Expand"
          >
            <ChevronDown
              className={cn("w-3.5 h-3.5 transition-transform", expanded && "rotate-180")}
            />
          </button>
          <button
            onClick={handleDelete}
            className="p-1.5 rounded hover:bg-danger/10 text-text-dim hover:text-danger"
            aria-label="Delete"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}

export function TaskQuickActions({
  onSchedule,
  onPriority,
}: {
  onSchedule: (date: string | null) => void;
  onPriority: (p: number) => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="p-1.5 rounded hover:bg-surface-hover text-text-dim hover:text-text"
      >
        <MoreHorizontal className="w-3.5 h-3.5" />
      </button>
      {open && (
        <div className="absolute right-0 top-8 z-20 bg-surface border border-border rounded-lg p-2 min-w-[140px] shadow-xl">
          <div className="text-[10px] uppercase tracking-wider text-text-dim px-2 py-1">
            Priority
          </div>
          {[1, 2, 3].map((p) => (
            <button
              key={p}
              onClick={() => {
                onPriority(p);
                setOpen(false);
              }}
              className={cn(
                "w-full text-left text-xs px-2 py-1.5 rounded hover:bg-surface-hover",
                priorityColors[p as 1 | 2 | 3],
              )}
            >
              {priorityLabels[p as 1 | 2 | 3]}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
