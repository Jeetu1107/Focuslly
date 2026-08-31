"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { BookOpen, Smile, Frown, Flame, Heart, Sparkles, Save } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardBody } from "@/components/ui/Card";
import type { Reflection } from "@/lib/actions/reflections";
import { upsertReflection } from "@/lib/actions/reflections";
import { useToast } from "@/lib/store";
import { cn, formatDate } from "@/lib/utils";

type Props = {
  current: Reflection | null;
  recent: Reflection[];
  today: string;
};

const PROMPTS = {
  wins: "What went well today? What are you proud of?",
  struggles: "What was challenging? What drained your energy?",
  tomorrowFocus: "What's the single most important thing for tomorrow?",
  gratitude: "What are you grateful for right now?",
};

export function ReflectionView({ current, recent, today }: Props) {
  const [rating, setRating] = useState<number>(current?.rating ?? 0);
  const [energy, setEnergy] = useState<number>(current?.energy ?? 0);
  const [wins, setWins] = useState(current?.wins ?? "");
  const [struggles, setStruggles] = useState(current?.struggles ?? "");
  const [tomorrowFocus, setTomorrowFocus] = useState(
    current?.tomorrowFocus ?? "",
  );
  const [gratitude, setGratitude] = useState(current?.gratitude ?? "");
  const [saving, setSaving] = useState(false);
  const toast = useToast((s) => s.push);

  useEffect(() => {
    if (current) {
      setRating(current.rating ?? 0);
      setEnergy(current.energy ?? 0);
      setWins(current.wins ?? "");
      setStruggles(current.struggles ?? "");
      setTomorrowFocus(current.tomorrowFocus ?? "");
      setGratitude(current.gratitude ?? "");
    }
  }, [current]);

  async function handleSave() {
    setSaving(true);
    await upsertReflection({
      date: today,
      rating: rating || null,
      energy: energy || null,
      wins: wins || null,
      struggles: struggles || null,
      tomorrowFocus: tomorrowFocus || null,
      gratitude: gratitude || null,
    });
    setSaving(false);
    toast("Reflection saved", "success");
  }

  const hasContent =
    rating || energy || wins || struggles || tomorrowFocus || gratitude;

  return (
    <div className="max-w-3xl mx-auto px-6 py-10 animate-fade-in">
      <header className="mb-8">
        <div className="flex items-center gap-2 text-accent text-sm mb-3">
          <BookOpen className="w-4 h-4" />
          <span>Reflection</span>
        </div>
        <h1 className="text-3xl md:text-4xl font-light tracking-tight">
          Daily reflection
        </h1>
        <p className="text-text-muted mt-2">{formatDate(new Date())}</p>
      </header>

      <div className="space-y-6">
        <Card>
          <CardBody>
            <div className="text-sm font-medium mb-4 flex items-center gap-2">
              <Smile className="w-4 h-4 text-accent" />
              How was your day overall?
            </div>
            <RatingRow value={rating} onChange={setRating} />
          </CardBody>
        </Card>

        <Card>
          <CardBody>
            <div className="text-sm font-medium mb-4 flex items-center gap-2">
              <Flame className="w-4 h-4 text-accent" />
              Energy level
            </div>
            <RatingRow value={energy} onChange={setEnergy} />
          </CardBody>
        </Card>

        <Card>
          <CardBody>
            <PromptField
              icon={<Sparkles className="w-4 h-4 text-accent" />}
              label="Wins"
              prompt={PROMPTS.wins}
              value={wins}
              onChange={setWins}
            />
          </CardBody>
        </Card>

        <Card>
          <CardBody>
            <PromptField
              icon={<Frown className="w-4 h-4 text-text-muted" />}
              label="Struggles"
              prompt={PROMPTS.struggles}
              value={struggles}
              onChange={setStruggles}
            />
          </CardBody>
        </Card>

        <Card>
          <CardBody>
            <PromptField
              icon={<BookOpen className="w-4 h-4 text-info" />}
              label="Tomorrow's focus"
              prompt={PROMPTS.tomorrowFocus}
              value={tomorrowFocus}
              onChange={setTomorrowFocus}
              singleLine
            />
          </CardBody>
        </Card>

        <Card>
          <CardBody>
            <PromptField
              icon={<Heart className="w-4 h-4 text-danger" />}
              label="Gratitude"
              prompt={PROMPTS.gratitude}
              value={gratitude}
              onChange={setGratitude}
            />
          </CardBody>
        </Card>

        <div className="flex justify-end">
          <Button
            onClick={handleSave}
            disabled={!hasContent || saving}
            size="lg"
          >
            <Save className="w-4 h-4" />
            {saving ? "Saving..." : current ? "Update reflection" : "Save reflection"}
          </Button>
        </div>

        {recent.length > 0 && (
          <div className="mt-10">
            <div className="text-xs uppercase tracking-wider text-text-dim mb-3">
              Recent reflections
            </div>
            <div className="grid grid-cols-7 gap-2">
              {recent.slice(0, 14).map((r) => {
                const date = new Date(r.date);
                return (
                  <div
                    key={r.id}
                    className="aspect-square rounded-lg border border-border bg-surface/40 p-2 flex flex-col items-center justify-center"
                    title={formatDate(date)}
                  >
                    <div className="text-[10px] text-text-dim">
                      {date.getDate()}
                    </div>
                    {r.rating ? (
                      <div className="text-lg">{ratingEmoji(r.rating)}</div>
                    ) : (
                      <div className="w-1 h-1 rounded-full bg-text-dim" />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function ratingEmoji(r: number) {
  if (r >= 5) return "😄";
  if (r >= 4) return "🙂";
  if (r >= 3) return "😐";
  if (r >= 2) return "😕";
  return "😞";
}

function RatingRow({
  value,
  onChange,
}: {
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <div className="flex items-center gap-2">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          onClick={() => onChange(n === value ? 0 : n)}
          className={cn(
            "flex-1 h-16 rounded-lg border transition-all text-2xl",
            value === n
              ? "border-accent bg-accent/10 scale-105"
              : "border-border bg-bg-subtle hover:border-border-strong",
          )}
        >
          {ratingEmoji(n)}
        </button>
      ))}
    </div>
  );
}

function PromptField({
  icon,
  label,
  prompt,
  value,
  onChange,
  singleLine,
}: {
  icon: React.ReactNode;
  label: string;
  prompt: string;
  value: string;
  onChange: (v: string) => void;
  singleLine?: boolean;
}) {
  return (
    <div>
      <div className="flex items-center gap-2 mb-2">
        {icon}
        <span className="text-sm font-medium">{label}</span>
      </div>
      <div className="text-xs text-text-dim mb-3">{prompt}</div>
      {singleLine ? (
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full h-10 px-3.5 rounded-lg bg-bg-subtle border border-border text-sm focus:border-accent outline-none"
          placeholder="..."
        />
      ) : (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full px-3.5 py-2.5 rounded-lg bg-bg-subtle border border-border text-sm leading-relaxed focus:border-accent outline-none min-h-[90px] resize-y"
          placeholder="..."
        />
      )}
    </div>
  );
}
