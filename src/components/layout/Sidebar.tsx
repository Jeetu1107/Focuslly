"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  CheckSquare,
  Timer,
  Sparkles,
  BarChart3,
  BookOpen,
  Brain,
  Settings,
  Flame,
  Focus,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/today", label: "Today", icon: LayoutDashboard, shortcut: "1" },
  { href: "/tasks", label: "Tasks", icon: CheckSquare, shortcut: "2" },
  { href: "/focus", label: "Focus", icon: Timer, shortcut: "3" },
  { href: "/habits", label: "Habits", icon: Flame, shortcut: "4" },
  { href: "/planner", label: "Planner", icon: Sparkles, shortcut: "5" },
  { href: "/analytics", label: "Analytics", icon: BarChart3, shortcut: "6" },
  { href: "/brain-dump", label: "Brain Dump", icon: Brain, shortcut: "7" },
  { href: "/reflection", label: "Reflection", icon: BookOpen, shortcut: "8" },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden md:flex w-60 shrink-0 flex-col border-r border-border bg-bg-subtle/60 backdrop-blur-sm sticky top-0 h-screen">
      <div className="px-5 py-6 flex items-center gap-2.5">
        <div className="relative">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent to-accent-hover flex items-center justify-center">
            <Focus className="w-4.5 h-4.5 text-bg" strokeWidth={2.5} />
          </div>
          <div className="absolute -inset-1 bg-accent/20 rounded-xl blur-md -z-10" />
        </div>
        <div>
          <div className="font-semibold text-sm tracking-tight">FocusOS</div>
          <div className="text-[11px] text-text-dim">Local · Private</div>
        </div>
      </div>

      <nav className="flex-1 px-3 space-y-0.5 overflow-y-auto">
        {navItems.map((item) => {
          const active = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "group flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors",
                active
                  ? "bg-surface text-text"
                  : "text-text-muted hover:text-text hover:bg-surface-hover",
              )}
            >
              <Icon
                className={cn(
                  "w-4 h-4 transition-colors",
                  active ? "text-accent" : "text-text-dim group-hover:text-text-muted",
                )}
                strokeWidth={2}
              />
              <span className="flex-1">{item.label}</span>
              <kbd className="text-[10px] font-mono text-text-dim opacity-0 group-hover:opacity-100 transition-opacity">
                {item.shortcut}
              </kbd>
            </Link>
          );
        })}
      </nav>

      <div className="px-3 pb-4">
        <Link
          href="/settings"
          className={cn(
            "flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors",
            pathname === "/settings"
              ? "bg-surface text-text"
              : "text-text-muted hover:text-text hover:bg-surface-hover",
          )}
        >
          <Settings
            className={cn(
              "w-4 h-4",
              pathname === "/settings" ? "text-accent" : "text-text-dim",
            )}
            strokeWidth={2}
          />
          <span>Settings</span>
        </Link>
      </div>
    </aside>
  );
}
