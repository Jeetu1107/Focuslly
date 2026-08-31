"use client";

import { create } from "zustand";

type FocusModeState = {
  active: boolean;
  intendedTask: string | null;
  startedAt: number | null;
  setFocusMode: (active: boolean, intendedTask?: string | null) => void;
};

export const useFocusMode = create<FocusModeState>((set) => ({
  active: false,
  intendedTask: null,
  startedAt: null,
  setFocusMode: (active, intendedTask = null) =>
    set({
      active,
      intendedTask,
      startedAt: active ? Date.now() : null,
    }),
}));

type ToastItem = {
  id: string;
  message: string;
  kind?: "info" | "success" | "error";
};

type ToastState = {
  toasts: ToastItem[];
  push: (message: string, kind?: ToastItem["kind"]) => void;
  dismiss: (id: string) => void;
};

export const useToast = create<ToastState>((set) => ({
  toasts: [],
  push: (message, kind = "info") => {
    const id = Math.random().toString(36).slice(2);
    set((s) => ({ toasts: [...s.toasts, { id, message, kind }] }));
    setTimeout(() => {
      set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
    }, 3500);
  },
  dismiss: (id) =>
    set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));
