"use client";

import { useState, useRef, useEffect } from "react";
import { Plus, ChevronDown } from "lucide-react";
import { createTask, type NewTask } from "@/lib/actions/tasks";
import { cn, todayISO, relativeDay } from "@/lib/utils";
import { useToast } from "@/lib/store";

type Props = {
  defaultScheduledDate?: string | null;
  defaultProject?: string | null;
  placeholder?: string;
  autoFocus?: boolean;
  onCreated?: () => void;
};

export function AddTaskForm({
  defaultScheduledDate = null,
  defaultProject = null,
  placeholder = "Add a task...",
  autoFocus = false,
  onCreated,
}: Props) {
  const [title, setTitle] = useState("");
  const [open, setOpen] = useState(false);
  const [priority, setPriority] = useState(2);
  const [dueDate, setDueDate] = useState("");
  const [scheduledDate, setScheduledDate] = useState(
    defaultScheduledDate ?? "",
  );
  const [project, setProject] = useState(defaultProject ?? "");
  const [submitting, setSubmitting] = useState(false);
  const toast = useToast((s) => s.push);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (autoFocus) inputRef.current?.focus();
  }, [autoFocus]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || submitting) return;
    setSubmitting(true);
    const input: NewTask = {
      title,
      priority,
      dueDate: dueDate || null,
      scheduledDate: scheduledDate || null,
      project: project || null,
    };
    await createTask(input);
    setTitle("");
    setPriority(2);
    setDueDate("");
    setScheduledDate(defaultScheduledDate ?? "");
    setProject("");
    setOpen(false);
    setSubmitting(false);
    toast("Task added", "success");
    onCreated?.();
    inputRef.current?.focus();
  }

  const quickDates = [
    { label: "Today", value: todayISO() },
    { label: "Tomorrow", value: relativeDay(1) },
    { label: "Next week", value: relativeDay(7) },
  ];

  return (
    <form
      onSubmit={handleSubmit}
      className={cn(
        "border rounded-lg bg-bg-subtle/40 transition-colors",
        open ? "border-accent/40" : "border-border hover:border-border-strong",
      )}
    >
      <div className="flex items-center gap-2 p-3">
        <div className="w-4 h-4 rounded-full border border-dashed border-border-strong flex items-center justify-center shrink-0">
          <Plus className="w-2.5 h-2.5 text-text-dim" />
        </div>
        <input
          ref={inputRef}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onFocus={() => setOpen(true)}
          placeholder={placeholder}
          className="flex-1 bg-transparent text-sm outline-none placeholder:text-text-dim"
          disabled={submitting}
        />
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="p-1 text-text-dim hover:text-text"
        >
          <ChevronDown
            className={cn("w-4 h-4 transition-transform", open && "rotate-180")}
          />
        </button>
      </div>

      {open && (
        <div className="px-3 pb-3 pt-1 space-y-3 border-t border-border/50">
          <div className="flex flex-wrap gap-2">
            <input
              type="text"
              value={project}
              onChange={(e) => setProject(e.target.value)}
              placeholder="Project (optional)"
              className="h-8 px-2.5 text-xs rounded-md bg-bg border border-border focus:border-accent outline-none min-w-[120px]"
            />
            <select
              value={priority}
              onChange={(e) => setPriority(Number(e.target.value))}
              className="h-8 px-2.5 text-xs rounded-md bg-bg border border-border focus:border-accent outline-none"
            >
              <option value={1}>Low priority</option>
              <option value={2}>Medium priority</option>
              <option value={3}>High priority</option>
            </select>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="h-8 px-2.5 text-xs rounded-md bg-bg border border-border focus:border-accent outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] text-text-dim uppercase tracking-wider">
              Schedule:
            </span>
            {quickDates.map((q) => (
              <button
                key={q.label}
                type="button"
                onClick={() =>
                  setScheduledDate(scheduledDate === q.value ? "" : q.value)
                }
                className={cn(
                  "text-xs px-2.5 py-1 rounded-md border transition-colors",
                  scheduledDate === q.value
                    ? "bg-accent/10 border-accent/40 text-accent"
                    : "bg-bg border-border text-text-muted hover:border-border-strong",
                )}
              >
                {q.label}
              </button>
            ))}
            {scheduledDate &&
              !quickDates.some((q) => q.value === scheduledDate) && (
                <span className="text-xs text-text-muted">{scheduledDate}</span>
              )}
            {scheduledDate && (
              <button
                type="button"
                onClick={() => setScheduledDate("")}
                className="text-xs text-text-dim hover:text-text"
              >
                Clear
              </button>
            )}
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={!title.trim() || submitting}
              className="h-8 px-4 text-xs font-medium rounded-md bg-accent text-bg hover:bg-accent-hover disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              {submitting ? "Adding..." : "Add task"}
            </button>
          </div>
        </div>
      )}
    </form>
  );
}
