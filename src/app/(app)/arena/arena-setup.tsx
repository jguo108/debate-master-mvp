"use client";

import Link from "next/link";
import { StartDebateForm } from "@/components/StartDebateForm";

export function ArenaSetup() {
  return (
    <main className="mx-auto max-w-7xl space-y-10 px-6 py-10">
      <section className="text-on-primary relative overflow-hidden rounded-xl bg-primary p-8 shadow-sm md:p-10">
        <div className="relative z-10 max-w-2xl">
          <p className="font-label mb-2 text-xs font-bold tracking-widest text-white/70 uppercase">
            Arena
          </p>
          <h1 className="font-headline mb-3 text-3xl font-extrabold tracking-tight md:text-4xl">
            Step into the ring
          </h1>
          <p className="text-lg leading-relaxed font-medium text-white/85">
            Choose a topic, pick an AI opponent, and set the round length. When you
            continue, your match starts immediately.
          </p>
        </div>
        <div className="absolute top-0 right-0 -mt-16 -mr-16 h-56 w-56 rounded-full bg-white/5 blur-3xl" />
      </section>

      <section className="border-outline-variant bg-surface mx-auto max-w-3xl rounded-xl border p-8 md:p-10">
        <div className="mb-8 flex items-center gap-3">
          <div className="bg-primary-container flex h-12 w-12 items-center justify-center rounded-lg">
            <span className="material-symbols-outlined text-primary text-3xl">swords</span>
          </div>
          <h2 className="font-headline text-on-surface text-2xl font-extrabold tracking-tight">
            Configure your match
          </h2>
        </div>
        <StartDebateForm submitLabel="Enter the Arena" />
        <p className="text-on-surface-variant mt-8 text-center text-sm">
          Prefer the full overview?{" "}
          <Link href="/dashboard" className="text-primary font-bold hover:underline">
            Go to Dashboard
          </Link>
        </p>
      </section>
    </main>
  );
}
