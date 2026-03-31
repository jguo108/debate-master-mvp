"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { DURATION_OPTIONS, MODEL_OPTIONS } from "@/lib/debate-config";
import type { AIModel } from "@/lib/db/types";

type StartDebateFormProps = {
  submitLabel?: string;
};

export function StartDebateForm({ submitLabel = "Enter the Arena" }: StartDebateFormProps) {
  const router = useRouter();
  const [topic, setTopic] = useState("");
  const [model, setModel] = useState<AIModel>("kimi");
  const [durationMin, setDurationMin] = useState(5);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const t = topic.trim();
    if (!t) return;
    const params = new URLSearchParams({
      topic: t,
      model,
      duration: String(durationMin),
    });
    router.push(`/arena?${params.toString()}`);
  }

  return (
    <form className="space-y-6" onSubmit={onSubmit}>
      <div>
        <label className="text-on-surface mb-2 block text-sm font-bold tracking-wide uppercase">
          What&apos;s the topic?
        </label>
        <input
          className="border-outline-variant bg-surface-container-low text-on-surface placeholder:text-on-surface-variant/50 focus:border-primary focus:ring-primary/40 w-full rounded-lg border p-4 font-medium transition-all focus:ring-2"
          placeholder="e.g., Should video games be in school?"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          type="text"
          required
          minLength={1}
          pattern=".*\S.*"
          title="Enter a debate topic (not only spaces)"
        />
      </div>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div>
          <label className="text-on-surface mb-2 block text-sm font-bold tracking-wide uppercase">
            Pick your opponent
          </label>
          <div className="relative">
            <select
              className="border-outline-variant bg-surface-container-low text-on-surface focus:border-primary focus:ring-primary/40 w-full cursor-pointer appearance-none rounded-lg border p-4 pr-12 font-medium transition-all focus:ring-2"
              value={model}
              onChange={(e) => setModel(e.target.value as AIModel)}
            >
              {MODEL_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
            <span
              className="material-symbols-outlined text-on-surface-variant pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-xl"
              aria-hidden
            >
              expand_more
            </span>
          </div>
        </div>
        <div>
          <label className="text-on-surface mb-2 block text-sm font-bold tracking-wide uppercase">
            Debate Duration
          </label>
          <div className="relative">
            <select
              className="border-outline-variant bg-surface-container-low text-on-surface focus:border-primary focus:ring-primary/40 w-full cursor-pointer appearance-none rounded-lg border p-4 pr-12 font-medium transition-all focus:ring-2"
              value={durationMin}
              onChange={(e) => setDurationMin(Number(e.target.value))}
            >
              {DURATION_OPTIONS.map((o) => (
                <option key={o.minutes} value={o.minutes}>
                  {o.label}
                </option>
              ))}
            </select>
            <span
              className="material-symbols-outlined text-on-surface-variant pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-xl"
              aria-hidden
            >
              expand_more
            </span>
          </div>
        </div>
      </div>
      <button
        type="submit"
        className="bg-primary text-on-primary hover:bg-primary/90 w-full rounded-lg py-4 text-lg font-bold shadow-sm transition-all active:scale-[0.98]"
      >
        {submitLabel}
      </button>
    </form>
  );
}
