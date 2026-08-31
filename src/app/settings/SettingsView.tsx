"use client";

import { useRef, useState } from "react";
import {
  Settings as SettingsIcon,
  Download,
  Upload,
  Shield,
  Database,
  Keyboard,
  AlertTriangle,
  Info,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/Card";
import {
  exportAllData,
  importData,
  type ExportData,
} from "@/lib/actions/data";
import { useToast } from "@/lib/store";

export function SettingsView() {
  const [exporting, setExporting] = useState(false);
  const [importing, setImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const toast = useToast((s) => s.push);

  async function handleExport() {
    setExporting(true);
    try {
      const data = await exportAllData();
      const blob = new Blob([JSON.stringify(data, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      const stamp = new Date().toISOString().slice(0, 10);
      a.href = url;
      a.download = `focusos-export-${stamp}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast("Data exported", "success");
    } catch (err) {
      toast("Export failed", "error");
    } finally {
      setExporting(false);
    }
  }

  async function handleImport(file: File, mode: "merge" | "replace") {
    setImporting(true);
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as ExportData;
      if (parsed.version !== 1) throw new Error("Invalid file");
      const { counts } = await importData(parsed, mode);
      const total = Object.values(counts).reduce((a, b) => a + b, 0);
      toast(`Imported ${total} records`, "success");
    } catch (err: any) {
      toast(err.message || "Import failed", "error");
    } finally {
      setImporting(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  return (
    <div className="max-w-3xl mx-auto px-6 py-10 animate-fade-in">
      <header className="mb-8">
        <div className="flex items-center gap-2 text-accent text-sm mb-3">
          <SettingsIcon className="w-4 h-4" />
          <span>Settings</span>
        </div>
        <h1 className="text-3xl md:text-4xl font-light tracking-tight">
          Settings
        </h1>
        <p className="text-text-muted mt-2">
          Your data, your control.
        </p>
      </header>

      <div className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-accent" />
              Privacy & data ownership
            </CardTitle>
          </CardHeader>
          <CardBody>
            <p className="text-sm text-text-muted leading-relaxed">
              FocusOS is local-first. All your data — tasks, habits, focus
              sessions, reflections — stays in your app instance. There are no
              user accounts, no analytics trackers, and no third-party cloud
              services involved.
            </p>
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Database className="w-4 h-4 text-accent" />
              Export & import
            </CardTitle>
          </CardHeader>
          <CardBody className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-3">
              <Button onClick={handleExport} disabled={exporting} className="flex-1">
                <Download className="w-4 h-4" />
                {exporting ? "Exporting..." : "Export all data"}
              </Button>
              <Button
                variant="secondary"
                onClick={() => fileInputRef.current?.click()}
                disabled={importing}
                className="flex-1"
              >
                <Upload className="w-4 h-4" />
                {importing ? "Importing..." : "Import from file"}
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  const confirmed = confirm(
                    "Import mode:\n\nOK = Replace all current data\nCancel = Merge with current data",
                  );
                  handleImport(f, confirmed ? "replace" : "merge");
                }}
              />
            </div>
            <div className="flex items-start gap-2 text-xs text-text-dim bg-bg-subtle border border-border rounded-lg p-3">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <div>
                <strong className="text-text-muted">Replace mode</strong> wipes
                everything before importing. <strong className="text-text-muted">Merge mode</strong>{" "}
                adds data alongside what you already have, skipping duplicates.
              </div>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Keyboard className="w-4 h-4 text-accent" />
              Keyboard shortcuts
            </CardTitle>
          </CardHeader>
          <CardBody>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
              <Shortcut keys="1" label="Go to Today" />
              <Shortcut keys="2" label="Go to Tasks" />
              <Shortcut keys="3" label="Go to Focus" />
              <Shortcut keys="4" label="Go to Habits" />
              <Shortcut keys="5" label="Go to Planner" />
              <Shortcut keys="6" label="Go to Analytics" />
              <Shortcut keys="7" label="Go to Brain Dump" />
              <Shortcut keys="8" label="Go to Reflection" />
              <Shortcut keys="Shift+Esc" label="Exit focus mode" />
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Info className="w-4 h-4 text-accent" />
              About FocusOS
            </CardTitle>
          </CardHeader>
          <CardBody>
            <p className="text-sm text-text-muted leading-relaxed mb-3">
              FocusOS is a calm, focused productivity operating system built on
              principles of simplicity, privacy, and deliberate work. Inspired by
              deep work philosophy and modern productivity research.
            </p>
            <div className="text-xs text-text-dim space-y-1">
              <div>Version 1.0.0 · Local-first edition</div>
              <div>
                Built with Next.js, React, Tailwind CSS, Drizzle ORM, Recharts,
                Framer Motion, Zustand.
              </div>
            </div>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}

function Shortcut({ keys, label }: { keys: string; label: string }) {
  return (
    <div className="flex items-center justify-between py-1.5">
      <span className="text-text-muted">{label}</span>
      <kbd className="px-2 py-0.5 text-xs font-mono rounded bg-bg-subtle border border-border text-text">
        {keys}
      </kbd>
    </div>
  );
}
