"use client";

import { useToast } from "@/lib/store";
import { cn } from "@/lib/utils";
import { CheckCircle2, Info, AlertCircle, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

export function ToastHost() {
  const toasts = useToast((s) => s.toasts);
  const dismiss = useToast((s) => s.dismiss);

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2 pointer-events-none">
      <AnimatePresence initial={false}>
        {toasts.map((t) => {
          const Icon =
            t.kind === "success"
              ? CheckCircle2
              : t.kind === "error"
                ? AlertCircle
                : Info;
          return (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: 40, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className={cn(
                "pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-lg border shadow-lg backdrop-blur-sm min-w-[260px]",
                t.kind === "success" &&
                  "bg-success/10 border-success/30 text-success",
                t.kind === "error" && "bg-danger/10 border-danger/30 text-danger",
                (!t.kind || t.kind === "info") &&
                  "bg-surface/95 border-border text-text",
              )}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="text-sm flex-1">{t.message}</span>
              <button
                onClick={() => dismiss(t.id)}
                className="text-text-dim hover:text-text"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
