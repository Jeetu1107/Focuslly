"use client";

import { useFocusMode } from "@/lib/store";
import { Button } from "@/components/ui/Button";
import { Focus, LogOut, Minimize2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import { formatTimer } from "@/lib/utils";

export function FocusOverlay() {
  const { active, intendedTask, startedAt, setFocusMode } = useFocusMode();
  const [elapsed, setElapsed] = useState(0);
  const [minimized, setMinimized] = useState(false);

  useEffect(() => {
    if (!active || !startedAt) return;
    const tick = () => setElapsed(Math.floor((Date.now() - startedAt) / 1000));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [active, startedAt]);

  useEffect(() => {
    if (!active) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape" && e.shiftKey) {
        setFocusMode(false);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [active, setFocusMode]);

  return (
    <AnimatePresence>
      {active && !minimized && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-[100] bg-bg/98 backdrop-blur-xl flex flex-col items-center justify-center p-8"
        >
          <div className="absolute top-6 right-6 flex gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setMinimized(true)}
              aria-label="Minimize focus"
            >
              <Minimize2 className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setFocusMode(false)}
              aria-label="Exit focus mode"
            >
              <LogOut className="w-4 h-4" />
            </Button>
          </div>

          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.1, duration: 0.4 }}
            className="flex flex-col items-center gap-8 max-w-2xl w-full"
          >
            <div className="flex items-center gap-3 text-accent">
              <div className="w-2 h-2 rounded-full bg-accent animate-pulse-dot" />
              <span className="text-sm uppercase tracking-[0.3em] font-medium">
                Deep Focus
              </span>
            </div>

            <Focus className="w-16 h-16 text-accent/40" strokeWidth={1.2} />

            <div className="text-center">
              <div className="text-6xl md:text-8xl font-light tracking-tight tabular-nums text-text">
                {formatTimer(elapsed)}
              </div>
              {intendedTask && (
                <div className="mt-6 text-lg text-text-muted max-w-xl">
                  {intendedTask}
                </div>
              )}
            </div>

            <div className="text-xs text-text-dim uppercase tracking-widest">
              Press Shift + Esc to exit
            </div>
          </motion.div>
        </motion.div>
      )}

      {active && minimized && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="fixed bottom-6 left-6 z-50 flex items-center gap-3 px-4 py-2.5 rounded-full bg-surface border border-border shadow-lg cursor-pointer hover:border-accent/50 transition-colors"
          onClick={() => setMinimized(false)}
        >
          <Focus className="w-4 h-4 text-accent" />
          <span className="text-sm font-medium tabular-nums">
            {formatTimer(elapsed)}
          </span>
          <span className="text-xs text-text-dim">Focus mode</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
