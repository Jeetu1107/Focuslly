"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

// Global keyboard shortcuts for navigation.
const NAV_MAP: Record<string, string> = {
  "1": "/today",
  "2": "/tasks",
  "3": "/focus",
  "4": "/habits",
  "5": "/planner",
  "6": "/analytics",
  "7": "/brain-dump",
  "8": "/reflection",
};

export function useKeyboardShortcuts() {
  const router = useRouter();

  useEffect(() => {
    function handler(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      const isEditable =
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        target?.isContentEditable === true;
      if (isEditable) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const path = NAV_MAP[e.key];
      if (path) {
        e.preventDefault();
        router.push(path);
      }
    }
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [router]);
}
