"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckSquare, Search, Filter, ListChecks } from "lucide-react";
import { TaskItem } from "@/components/tasks/TaskItem";
import { AddTaskForm } from "@/components/tasks/AddTaskForm";
import type { Task } from "@/lib/actions/tasks";
import { cn } from "@/lib/utils";

type Props = { open: Task[]; done: Task[] };

type FilterType = "all" | "high" | "today" | "overdue";

export function TasksView({ open, done }: Props) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<FilterType>("all");
  const [showDone, setShowDone] = useState(false);

  const today = new Date().toISOString().slice(0, 10);

  const filterFn = (t: Task) => {
    const matchesQuery = !query || t.title.toLowerCase().includes(query.toLowerCase());
    if (!matchesQuery) return false;
    if (filter === "high") return t.priority === 3;
    if (filter === "today") return t.scheduledDate === today || t.dueDate === today;
    if (filter === "overdue")
      return t.dueDate && t.dueDate < today && t.status !== "done";
    return true;
  };

  const filteredOpen = open.filter(filterFn);
  const filteredDone = done.filter(filterFn).slice(0, 30);

  const filterOptions: { id: FilterType; label: string }[] = [
    { id: "all", label: "All" },
    { id: "high", label: "High priority" },
    { id: "today", label: "Due today" },
    { id: "overdue", label: "Overdue" },
  ];

  return (
    <div className="max-w-3xl mx-auto px-6 py-10 animate-fade-in">
      <header className="mb-8">
        <div className="flex items-center gap-2 text-accent text-sm mb-3">
          <CheckSquare className="w-4 h-4" />
          <span>Tasks</span>
        </div>
        <h1 className="text-3xl md:text-4xl font-light tracking-tight">
          All tasks
        </h1>
        <p className="text-text-muted mt-2">
          {open.length} open · {done.length} completed
        </p>
      </header>

      <div className="space-y-3 mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-dim" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tasks..."
            className="w-full h-11 pl-10 pr-3 rounded-lg bg-surface border border-border text-sm focus:border-accent outline-none"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          {filterOptions.map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={cn(
                "text-xs px-3 py-1.5 rounded-full border transition-colors",
                filter === f.id
                  ? "bg-accent/10 border-accent/40 text-accent"
                  : "bg-surface border-border text-text-muted hover:text-text hover:border-border-strong",
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <AddTaskForm placeholder="Add a task..." autoFocus />

      <div className="mt-6 space-y-2">
        <AnimatePresence mode="popLayout">
          {filteredOpen.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center py-16 text-center"
            >
              <ListChecks className="w-10 h-10 text-text-dim mb-3" />
              <div className="text-sm font-medium mb-1">
                {query ? "No matches" : "All clear"}
              </div>
              <div className="text-xs text-text-muted">
                {query ? "Try a different search" : "Nothing to do right now"}
              </div>
            </motion.div>
          ) : (
            filteredOpen.map((t) => <TaskItem key={t.id} task={t} />)
          )}
        </AnimatePresence>
      </div>

      {done.length > 0 && (
        <div className="mt-10">
          <button
            onClick={() => setShowDone((v) => !v)}
            className="flex items-center gap-2 text-sm text-text-muted hover:text-text mb-3"
          >
            <Filter className="w-4 h-4" />
            <span className="uppercase tracking-wider text-xs">
              Completed ({done.length})
            </span>
          </button>
          <AnimatePresence initial={false}>
            {showDone && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden space-y-2"
              >
                {filteredDone.map((t) => (
                  <TaskItem key={t.id} task={t} />
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
