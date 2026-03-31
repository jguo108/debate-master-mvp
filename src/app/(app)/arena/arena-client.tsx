"use client";

import { useSearchParams } from "next/navigation";
import { MODEL_OPTIONS } from "@/lib/debate-config";
import type { AIModel } from "@/lib/db/types";
import { ArenaDebateSession } from "./arena-debate-session";
import { ArenaSetup } from "./arena-setup";

function parseModelParam(raw: string | null): AIModel {
  if (raw && MODEL_OPTIONS.some((o) => o.value === raw)) {
    return raw as AIModel;
  }
  return "kimi";
}

export function ArenaClient() {
  const searchParams = useSearchParams();
  const topic = searchParams.get("topic")?.trim() ?? "";
  const model = parseModelParam(searchParams.get("model"));
  const durationMin = Number(searchParams.get("duration") ?? "5") || 5;

  if (!topic) {
    return <ArenaSetup />;
  }
  return <ArenaDebateSession topic={topic} model={model} durationMin={durationMin} />;
}
