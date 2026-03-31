import type { AIModel } from "@/lib/db/types";

export const MODEL_OPTIONS: { value: AIModel; label: string }[] = [
  { value: "kimi", label: "Kimi (Friendly & Helpful)" },
  { value: "llama", label: "Llama (Analytical & Sharp)" },
  { value: "mistral", label: "Mistral (Creative & Quick)" },
];

export const DURATION_OPTIONS: { label: string; minutes: number }[] = [
  { label: "1 Minute (Lightning)", minutes: 1 },
  { label: "5 Minutes (Quick)", minutes: 5 },
  { label: "10 Minutes (Standard)", minutes: 10 },
  { label: "30 Minutes (Deep Dive)", minutes: 30 },
  { label: "60 Minutes (Marathon)", minutes: 60 },
];
