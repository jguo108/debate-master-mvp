"use client";

import { useMemo, useState } from "react";
import { DebateDetailModal } from "@/components/history/DebateDetailModal";
import { useApp } from "@/contexts/app-provider";
import type { AIModel, DebateRecord } from "@/lib/db/types";

function initials(name: string) {
  return name
    .split(/\s+/)
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function outcomeChip(debate: DebateRecord) {
  if (debate.outcome === "win") {
    return (
      <span className="bg-primary/10 text-primary rounded-lg px-4 py-1 text-sm font-bold">
        Win
      </span>
    );
  }
  if (debate.outcome === "loss" || debate.outcome === "forfeit") {
    return (
      <span className="bg-error/10 text-error rounded-lg px-4 py-1 text-sm font-bold">
        Loss
      </span>
    );
  }
  return (
    <span className="bg-outline/10 text-on-surface rounded-lg px-4 py-1 text-sm font-bold">
      Tie
    </span>
  );
}

function leftAccent(debate: DebateRecord) {
  if (debate.outcome === "win") return "bg-primary";
  if (debate.outcome === "loss" || debate.outcome === "forfeit") return "bg-error";
  return "bg-outline";
}

function toIsoDateLocal(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function isoDateDaysAgo(days: number) {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return toIsoDateLocal(d);
}

function isoToday() {
  return toIsoDateLocal(new Date());
}

function debateEndedInDateRange(
  endedAt: string,
  dateStart: string,
  dateEnd: string,
) {
  const ended = new Date(endedAt).getTime();
  let start = dateStart;
  let end = dateEnd;
  if (start && end && start > end) {
    [start, end] = [end, start];
  }
  if (start) {
    const t = new Date(`${start}T00:00:00`).getTime();
    if (ended < t) return false;
  }
  if (end) {
    const t = new Date(`${end}T23:59:59.999`).getTime();
    if (ended > t) return false;
  }
  return true;
}

export default function HistoryPage() {
  const { debates } = useApp();
  const [query, setQuery] = useState("");
  const [outcome, setOutcome] = useState<"all" | "win" | "loss" | "tie">("all");
  const [dateStart, setDateStart] = useState(() => isoDateDaysAgo(30));
  const [dateEnd, setDateEnd] = useState(() => isoToday());
  const [opponent, setOpponent] = useState<"all" | AIModel>("all");
  const [selected, setSelected] = useState<DebateRecord | null>(null);

  const filtered = useMemo(() => {
    return debates.filter((d) => {
      if (!debateEndedInDateRange(d.endedAt, dateStart, dateEnd)) return false;
      if (outcome !== "all") {
        if (outcome === "win" && d.outcome !== "win") return false;
        if (outcome === "loss" && d.outcome !== "loss" && d.outcome !== "forfeit")
          return false;
        if (outcome === "tie" && d.outcome !== "tie") return false;
      }
      if (opponent !== "all" && d.opponentModel !== opponent) return false;
      const q = query.trim().toLowerCase();
      if (!q) return true;
      return (
        d.topic.toLowerCase().includes(q) ||
        d.opponentDisplay.toLowerCase().includes(q)
      );
    });
  }, [dateEnd, dateStart, debates, opponent, outcome, query]);

  return (
    <>
      <main className="mx-auto max-w-7xl px-6 py-10">
        <header className="mb-10">
          <h1 className="font-headline text-on-surface mb-2 text-4xl font-extrabold tracking-tight md:text-5xl">
            Debate History
          </h1>
          <p className="text-secondary text-lg">
            Review your past performances and sharpen your logic.
          </p>
        </header>

        <section className="mb-12 space-y-6">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
            <div className="border-outline-variant/30 bg-surface-container-low flex flex-col justify-center rounded-lg border p-6 lg:col-span-2">
              <label className="text-secondary mb-3 text-[0.6875rem] font-bold tracking-widest uppercase">
                Search Topic
              </label>
              <div className="relative">
                <span className="material-symbols-outlined text-outline absolute top-1/2 left-4 -translate-y-1/2">
                  search
                </span>
                <input
                  className="border-outline-variant bg-surface-container-lowest text-on-surface placeholder:text-outline-variant focus:border-primary focus:ring-primary/20 w-full rounded-lg border py-3 pr-4 pl-12 transition-all focus:ring-2"
                  placeholder="e.g. Climate Change, Artificial Intelligence..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  type="search"
                />
              </div>
            </div>
            <div className="border-outline-variant/30 bg-surface-container-low rounded-lg border p-6">
              <label className="text-secondary mb-3 block text-[0.6875rem] font-bold tracking-widest uppercase">
                Result Status
              </label>
              <select
                className="border-outline-variant bg-surface-container-lowest text-on-surface focus:border-primary focus:ring-primary/20 w-full rounded-lg border py-3 pr-4 pl-4 focus:ring-2"
                value={outcome}
                onChange={(e) =>
                  setOutcome(e.target.value as typeof outcome)
                }
              >
                <option value="all">All Outcomes</option>
                <option value="win">Victory</option>
                <option value="loss">Defeat</option>
                <option value="tie">Tie</option>
              </select>
            </div>
            <div className="border-outline-variant/30 bg-surface-container-low rounded-lg border p-6">
              <label className="text-secondary mb-3 block text-[0.6875rem] font-bold tracking-widest uppercase">
                Opponent (AI)
              </label>
              <select
                className="border-outline-variant bg-surface-container-lowest text-on-surface focus:border-primary focus:ring-primary/20 w-full rounded-lg border py-3 pr-4 pl-4 focus:ring-2"
                value={opponent}
                onChange={(e) => setOpponent(e.target.value as typeof opponent)}
              >
                <option value="all">All models</option>
                <option value="kimi">Kimi</option>
                <option value="llama">Llama</option>
                <option value="mistral">Mistral</option>
              </select>
            </div>
          </div>
          <div className="border-outline-variant/30 bg-surface-container-low rounded-lg border p-6">
            <label className="text-secondary mb-3 block text-[0.6875rem] font-bold tracking-widest uppercase">
              Date range
            </label>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="history-date-start"
                  className="text-secondary mb-2 block text-[0.6875rem] font-bold tracking-widest uppercase"
                >
                  Start date
                </label>
                <div className="relative">
                  <input
                    id="history-date-start"
                    type="date"
                    value={dateStart}
                    onChange={(e) => setDateStart(e.target.value)}
                    max={dateEnd || undefined}
                    className="border-outline-variant bg-surface-container-lowest text-on-surface focus:border-primary focus:ring-primary/20 w-full rounded-lg border py-3 pr-4 pl-12 font-medium transition-all focus:ring-2"
                  />
                  <span className="material-symbols-outlined text-outline pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-xl">
                    calendar_month
                  </span>
                </div>
              </div>
              <div>
                <label
                  htmlFor="history-date-end"
                  className="text-secondary mb-2 block text-[0.6875rem] font-bold tracking-widest uppercase"
                >
                  End date
                </label>
                <div className="relative">
                  <input
                    id="history-date-end"
                    type="date"
                    value={dateEnd}
                    onChange={(e) => setDateEnd(e.target.value)}
                    min={dateStart || undefined}
                    className="border-outline-variant bg-surface-container-lowest text-on-surface focus:border-primary focus:ring-primary/20 w-full rounded-lg border py-3 pr-4 pl-12 font-medium transition-all focus:ring-2"
                  />
                  <span className="material-symbols-outlined text-outline pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-xl">
                    event
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className="space-y-4">
          <div className="text-secondary/60 hidden grid-cols-12 px-8 py-4 text-[0.6875rem] font-bold tracking-widest uppercase md:grid">
            <div className="col-span-5">Debate Topic</div>
            <div className="col-span-2">Opponent</div>
            <div className="col-span-2 text-center">Date</div>
            <div className="col-span-2 text-center">Result</div>
            <div className="col-span-1" />
          </div>
          {filtered.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => setSelected(d)}
              className="border-outline-variant/50 hover:border-primary/50 group relative grid w-full cursor-pointer grid-cols-1 items-center gap-4 overflow-hidden rounded-lg border bg-surface-container-lowest px-6 py-6 text-left shadow-sm transition-all hover:bg-white md:grid-cols-12 md:gap-4 md:px-8"
            >
              <div
                className={`absolute top-0 bottom-0 left-0 w-1 ${leftAccent(d)}`}
              />
              <div className="col-span-5">
                <h3 className="text-on-surface group-hover:text-primary mb-1 text-xl font-bold transition-colors">
                  {d.topic}
                </h3>
                <div className="flex flex-wrap gap-2">
                  {d.league ? (
                    <span className="border-outline-variant/30 bg-surface-container text-secondary rounded border px-2 py-0.5 text-[10px] font-bold uppercase">
                      {d.league}
                    </span>
                  ) : null}
                  <span className="border-outline-variant/30 bg-surface-container text-secondary rounded border px-2 py-0.5 text-[10px] font-bold uppercase">
                    {d.durationMinutes} Mins
                  </span>
                </div>
              </div>
              <div className="col-span-2 flex items-center gap-3">
                <div className="bg-primary-container text-on-primary-container flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold">
                  {initials(d.opponentDisplay)}
                </div>
                <span className="font-medium">{d.opponentDisplay}</span>
              </div>
              <div className="text-secondary col-span-2 text-center font-medium">
                {new Date(d.endedAt).toLocaleDateString(undefined, {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                })}
                <br />
                <span className="text-xs opacity-60">
                  {new Date(d.endedAt).toLocaleTimeString([], {
                    hour: "numeric",
                    minute: "2-digit",
                  })}
                </span>
              </div>
              <div className="col-span-2 flex justify-center">{outcomeChip(d)}</div>
              <div className="col-span-1 flex justify-end">
                <span className="text-outline-variant group-hover:text-primary transition-colors">
                  <span className="material-symbols-outlined">chevron_right</span>
                </span>
              </div>
            </button>
          ))}
        </div>
      </main>

      <DebateDetailModal
        debate={selected}
        open={selected !== null}
        onClose={() => setSelected(null)}
      />
    </>
  );
}
