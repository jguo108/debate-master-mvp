"use client";

import Link from "next/link";
import { useMemo } from "react";
import { StartDebateForm } from "@/components/StartDebateForm";
import { useApp } from "@/contexts/app-provider";

function formatRecentDate(iso: string) {
  const d = new Date(iso);
  const now = new Date();
  const diff = now.getTime() - d.getTime();
  const days = Math.floor(diff / (86400 * 1000));
  if (days === 0) return "Today";
  if (days === 1) return "Yesterday";
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export default function DashboardPage() {
  const { user, debates } = useApp();

  const stats = useMemo(() => {
    const completed = debates.length;
    const wins = debates.filter((d) => d.outcome === "win").length;
    const winRate = completed ? Math.round((wins / completed) * 100) : 0;
    const avg =
      completed > 0
        ? (
            debates.reduce((s, d) => s + d.score, 0) / completed
          ).toFixed(1)
        : "—";
    return {
      completed,
      wins,
      winRate,
      avg,
      weeklyDelta: 5,
    };
  }, [debates]);

  const recent = useMemo(() => debates.slice(0, 3), [debates]);

  const displayName = user?.username ?? "Debater";

  return (
    <main className="mx-auto max-w-7xl space-y-10 px-6 py-10">
      <section className="text-on-primary relative overflow-hidden rounded-xl bg-primary p-8 shadow-sm md:p-12">
        <div className="relative z-10 max-w-2xl">
          <h1 className="font-headline mb-4 text-4xl font-extrabold tracking-tight md:text-5xl">
            Welcome back, {displayName}! 🚀
          </h1>
          <p className="mb-6 text-lg leading-relaxed font-medium text-white/80">
            Ready to sharpen your logic? Your next opponent is waiting in the
            Arena. Let&apos;s make some winning points today!
          </p>
          <div className="flex gap-4">
            <div className="flex items-center gap-3 rounded-lg border border-white/20 bg-white/10 p-4 backdrop-blur-md">
              <span
                className="material-symbols-outlined text-3xl text-white"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                military_tech
              </span>
              <div>
                <p className="text-xs font-bold tracking-widest text-white/70 uppercase">
                  Current Rank
                </p>
                <p className="text-lg font-bold">{user?.rankLabel ?? "Logician Pro"}</p>
              </div>
            </div>
          </div>
        </div>
        <div className="absolute top-0 right-0 -mt-20 -mr-20 h-64 w-64 rounded-full bg-white/5 blur-3xl" />
      </section>

      <section className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <div className="border-outline-variant bg-surface group relative overflow-hidden rounded-xl border p-6">
          <div className="bg-primary/20 absolute top-0 bottom-0 left-0 w-1.5" />
          <span className="material-symbols-outlined text-primary mb-2">forum</span>
          <p className="text-on-surface-variant text-xs font-bold tracking-widest uppercase">
            Debates Completed
          </p>
          <p className="font-headline text-on-surface mt-1 text-4xl font-extrabold">
            {stats.completed}
          </p>
          <div className="flex items-center gap-1 text-sm font-bold text-primary">
            <span>+{stats.weeklyDelta} this week</span>
            <span className="material-symbols-outlined text-sm">trending_up</span>
          </div>
        </div>
        <div className="border-outline-variant bg-surface group relative overflow-hidden rounded-xl border p-6">
          <div className="bg-primary absolute top-0 bottom-0 left-0 w-1.5" />
          <span className="material-symbols-outlined text-primary mb-2">trophy</span>
          <p className="text-on-surface-variant text-xs font-bold tracking-widest uppercase">
            Victories
          </p>
          <p className="font-headline text-on-surface mt-1 text-4xl font-extrabold">
            {stats.wins}
          </p>
          <div className="flex items-center gap-1 text-sm font-bold text-primary">
            <span>{stats.winRate}% Win Rate</span>
          </div>
        </div>
        <div className="border-outline-variant bg-surface group relative overflow-hidden rounded-xl border p-6">
          <div className="bg-on-surface-variant absolute top-0 bottom-0 left-0 w-1.5" />
          <span className="material-symbols-outlined text-on-surface-variant mb-2">
            star
          </span>
          <p className="text-on-surface-variant text-xs font-bold tracking-widest uppercase">
            Average Score
          </p>
          <p className="font-headline text-on-surface mt-1 text-4xl font-extrabold">
            {stats.avg}
          </p>
          <div className="text-on-surface-variant flex items-center gap-1 text-sm">
            <span>Top 10% of users</span>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        <section className="border-outline-variant bg-surface lg:col-span-7 rounded-xl border p-8">
          <div className="mb-8 flex items-center gap-3">
            <div className="bg-primary-container flex h-12 w-12 items-center justify-center rounded-lg">
              <span className="material-symbols-outlined text-primary text-3xl" data-icon="add_box">
                add_box
              </span>
            </div>
            <h2 className="font-headline text-on-surface text-2xl font-extrabold tracking-tight">
              Start a New Debate
            </h2>
          </div>
          <StartDebateForm />
        </section>

        <section className="lg:col-span-5 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-on-surface text-2xl font-extrabold tracking-tight">
              Recent History
            </h2>
            <Link
              href="/history"
              className="text-primary text-sm font-bold hover:underline"
            >
              View All
            </Link>
          </div>
          <div className="space-y-4">
            {recent.map((d) => {
              const win = d.outcome === "win";
              const loss = d.outcome === "loss" || d.outcome === "forfeit";
              return (
                <div
                  key={d.id}
                  className="border-outline-variant bg-surface hover:bg-surface-container-low group flex items-center gap-4 rounded-xl border p-5 transition-colors"
                >
                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full border ${
                      win
                        ? "border-green-200 bg-green-50"
                        : loss
                          ? "border-red-200 bg-red-50"
                          : "border-outline-variant bg-surface-container-low"
                    }`}
                  >
                    <span
                      className={`material-symbols-outlined ${win ? "text-green-600" : loss ? "text-red-600" : "text-on-surface-variant"}`}
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      {win ? "check_circle" : loss ? "cancel" : "balance"}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-on-surface truncate font-bold">{d.topic}</h3>
                    <p className="text-on-surface-variant text-sm">
                      {formatRecentDate(d.endedAt)} • Against {d.opponentDisplay}
                    </p>
                  </div>
                  <div className="text-right">
                    <span
                      className={`block font-black ${win ? "text-primary" : loss ? "text-on-surface-variant" : "text-on-surface"}`}
                    >
                      {win ? "WIN" : loss ? "LOSS" : "TIE"}
                    </span>
                    <span className="text-on-surface-variant text-xs font-bold uppercase">
                      {d.score.toFixed(1)}/10
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="text-inverse-on-surface bg-inverse-surface rounded-xl p-6 shadow-md">
            <div className="mb-4 flex items-center gap-3">
              <span className="material-symbols-outlined text-primary-container text-3xl">
                workspace_premium
              </span>
              <h4 className="font-headline font-bold text-white">Weekly Leaderboard</h4>
            </div>
            <div className="flex items-center justify-between border-b border-white/10 py-2">
              <span className="text-sm">1. DebateWhiz_99</span>
              <span className="text-primary-container font-bold">2450 pts</span>
            </div>
            <div className="flex items-center justify-between border-b border-white/10 py-2">
              <span className="text-sm font-bold text-primary-container">
                14. {displayName} (You)
              </span>
              <span className="text-primary-container font-bold">1820 pts</span>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
