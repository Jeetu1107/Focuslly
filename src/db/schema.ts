import {
  pgTable,
  text,
  timestamp,
  integer,
  boolean,
  index,
} from "drizzle-orm/pg-core";

export const tasks = pgTable(
  "tasks",
  {
    id: text("id").primaryKey(),
    title: text("title").notNull(),
    notes: text("notes"),
    project: text("project"),
    priority: integer("priority").notNull().default(2), // 1=low, 2=medium, 3=high
    status: text("status").notNull().default("todo"), // todo, in_progress, done
    dueDate: text("due_date"),
    scheduledDate: text("scheduled_date"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    completedAt: timestamp("completed_at", { withTimezone: true }),
    orderIndex: integer("order_index").notNull().default(0),
  },
  (table) => ({
    statusIdx: index("tasks_status_idx").on(table.status),
    scheduledIdx: index("tasks_scheduled_idx").on(table.scheduledDate),
    dueIdx: index("tasks_due_idx").on(table.dueDate),
  }),
);

export const pomodoroSessions = pgTable(
  "pomodoro_sessions",
  {
    id: text("id").primaryKey(),
    taskId: text("task_id"),
    durationMinutes: integer("duration_minutes").notNull(),
    startedAt: timestamp("started_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    endedAt: timestamp("ended_at", { withTimezone: true }),
    completed: boolean("completed").notNull().default(false),
    taskTitle: text("task_title"),
  },
  (table) => ({
    startedIdx: index("pomodoro_started_idx").on(table.startedAt),
  }),
);

export const habits = pgTable("habits", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  color: text("color").notNull().default("#f59e0b"),
  icon: text("icon").notNull().default("star"),
  frequency: text("frequency").notNull().default("daily"), // daily, weekly
  target: integer("target").notNull().default(1),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  archivedAt: timestamp("archived_at", { withTimezone: true }),
});

export const habitLogs = pgTable(
  "habit_logs",
  {
    id: text("id").primaryKey(),
    habitId: text("habit_id")
      .notNull()
      .references(() => habits.id, { onDelete: "cascade" }),
    date: text("date").notNull(), // YYYY-MM-DD
    count: integer("count").notNull().default(1),
    loggedAt: timestamp("logged_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => ({
    habitDateIdx: index("habit_logs_habit_date_idx").on(
      table.habitId,
      table.date,
    ),
  }),
);

export const reflections = pgTable("reflections", {
  id: text("id").primaryKey(),
  date: text("date").notNull().unique(), // YYYY-MM-DD
  rating: integer("rating"), // 1-5
  energy: integer("energy"), // 1-5
  wins: text("wins"),
  struggles: text("struggles"),
  tomorrowFocus: text("tomorrow_focus"),
  gratitude: text("gratitude"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const brainDumps = pgTable("brain_dumps", {
  id: text("id").primaryKey(),
  content: text("content").notNull(),
  parsedTasksCount: integer("parsed_tasks_count").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const focusSessions = pgTable(
  "focus_sessions",
  {
    id: text("id").primaryKey(),
    startedAt: timestamp("started_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    endedAt: timestamp("ended_at", { withTimezone: true }),
    intendedTask: text("intended_task"),
    durationMinutes: integer("duration_minutes"),
  },
  (table) => ({
    startedIdx: index("focus_started_idx").on(table.startedAt),
  }),
);

export const settings = pgTable("settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});
