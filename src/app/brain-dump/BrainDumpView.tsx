"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Brain,
  Trash2,
  Sparkles,
  ArrowRight,
  FileText,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardBody } from "@/components/ui/Card";
import type { BrainDump } from "@/lib/actions/brainDump";
import {
  saveBrainDump,
  deleteBrainDump,
  parseBrainDumpToTasks,
} from "@/lib/actions/brainDump";
import { extractTasksFromText } from "@/lib/extractTasks";
import { useToast } from "@/lib/store";
import { cn } from "@/lib/utils";

type Props = { dumps: BrainDump[] };

export function BrainDumpView({ dumps }: Props) {
  const [content, setContent] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [parsing, setParsing] = useState<string | null>(null);
  const toast = useToast((s) => s.push);

  const preview = extractTasksFromText(content);

  async function handleSave() {
    if (!content.trim() || submitting) return;
    setSubmitting(true);
    await saveBrainDump(content);
    setContent("");
    setSubmitting(false);
    toast("Brain dump saved", "success");
  }

  async function handleParse(id: string) {
    setParsing(id);
    const result = await parseBrainDumpToTasks(id);
    setParsing(null);
    toast(
      result.created > 0
        ? `Created ${result.created} task${result.created === 1 ? "" : "s"}`
        : "No tasks found",
      result.created > 0 ? "success" : "info",
    );
  }

  async function handleDelete(id: string) {
    await deleteBrainDump(id);
    toast("Dump deleted");
  }

  return (
    <div className="max-w-4xl mx-auto px-6 py-10 animate-fade-in">
      <header className="mb-8">
        <div className="flex items-center gap-2 text-accent text-sm mb-3">
          <Brain className="w-4 h-4" />
          <span>Brain dump</span>
        </div>
        <h1 className="text-3xl md:text-4xl font-light tracking-tight">
          Clear your head
        </h1>
        <p className="text-text-muted mt-2 max-w-2xl">
          Write everything on your mind — worries, ideas, to-dos, random
          thoughts. Then let FocusOS help extract actionable tasks.
        </p>
      </header>

      <div className="grid md:grid-cols-5 gap-6">
        <div className="md:col-span-3">
          <Card>
            <CardBody>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="What's on your mind right now? Write freely — one thought per line works best..."
                className="w-full min-h-[320px] bg-transparent text-sm leading-relaxed resize-none outline-none placeholder:text-text-dim"
              />
              <div className="flex items-center justify-between mt-4 pt-4 border-t border-border">
                <div className="text-xs text-text-dim">
                  {content.length} chars · {preview.length} potential tasks
                </div>
                <Button
                  onClick={handleSave}
                  disabled={!content.trim() || submitting}
                >
                  <Sparkles className="w-4 h-4" />
                  {submitting ? "Saving..." : "Save dump"}
                </Button>
              </div>
            </CardBody>
          </Card>

          {content.trim() && preview.length > 0 && (
            <Card className="mt-4 border-accent/30">
              <CardBody>
                <div className="text-xs uppercase tracking-wider text-text-dim mb-3 flex items-center gap-2">
                  <Sparkles className="w-3.5 h-3.5" />
                  Preview: detected tasks
                </div>
                <ul className="space-y-1.5 max-h-60 overflow-y-auto">
                  {preview.slice(0, 20).map((t, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2 text-sm py-1.5 border-b border-border/40 last:border-0"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-accent mt-0.5 shrink-0" />
                      <span className="text-text-muted">{t}</span>
                    </li>
                  ))}
                  {preview.length > 20 && (
                    <li className="text-xs text-text-dim pt-2">
                      + {preview.length - 20} more
                    </li>
                  )}
                </ul>
              </CardBody>
            </Card>
          )}
        </div>

        <div className="md:col-span-2">
          <div className="text-xs uppercase tracking-wider text-text-dim mb-3">
            Previous dumps ({dumps.length})
          </div>
          <div className="space-y-3">
            {dumps.length === 0 ? (
              <Card>
                <CardBody>
                  <div className="text-center py-8">
                    <Brain className="w-8 h-8 text-text-dim mx-auto mb-3" />
                    <div className="text-sm text-text-muted">
                      No brain dumps yet
                    </div>
                    <div className="text-xs text-text-dim mt-1">
                      Start writing to clear your head
                    </div>
                  </div>
                </CardBody>
              </Card>
            ) : (
              <AnimatePresence>
                {dumps.map((d) => (
                  <motion.div
                    key={d.id}
                    layout
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                  >
                    <Card>
                      <CardBody className="p-4">
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <div className="text-[11px] text-text-dim">
                            {new Date(d.createdAt).toLocaleString("en", {
                              month: "short",
                              day: "numeric",
                              hour: "numeric",
                              minute: "2-digit",
                            })}
                          </div>
                          <div className="flex gap-1">
                            <Button
                              size="icon-sm"
                              variant="ghost"
                              onClick={() => handleParse(d.id)}
                              disabled={parsing === d.id}
                              aria-label="Extract tasks"
                            >
                              {parsing === d.id ? (
                                <div className="w-3 h-3 border-2 border-accent border-t-transparent rounded-full animate-spin" />
                              ) : (
                                <ArrowRight className="w-3.5 h-3.5" />
                              )}
                            </Button>
                            <Button
                              size="icon-sm"
                              variant="ghost"
                              onClick={() => handleDelete(d.id)}
                              aria-label="Delete"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </Button>
                          </div>
                        </div>
                        <div className="text-xs text-text-muted whitespace-pre-wrap line-clamp-4">
                          {d.content}
                        </div>
                        {d.parsedTasksCount > 0 && (
                          <div className="mt-2 text-[10px] text-success flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" />
                            {d.parsedTasksCount} tasks extracted
                          </div>
                        )}
                      </CardBody>
                    </Card>
                  </motion.div>
                ))}
              </AnimatePresence>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
