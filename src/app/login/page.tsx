"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { useApp } from "@/contexts/app-provider";
import { isSupabaseEnabled } from "@/lib/supabase/config";

const HERO_IMG =
  "https://lh3.googleusercontent.com/aida-public/AB6AXuB8HLXyVKV31pMhvUwL5RtRjuYs7BVbDtbLoZ4sbrwkpA3nQMvsFX0TKIGAOVxW2_zSH7lHAFXLp2jgA3tqQWu_Bd6KZjaaUd3BVdn9fmwPnl5cqCd0t_0TdlMe1JvjMc0-qyZWnXwGu9dDNpwn5vAOYV6OpWLWCR_n3bMg4Kid0xPd8rV6kO0CBSeOTbbwhUtFXi_uV1yyyLHlyk7hBg7Mf3lib3PJVKoJwTCz73nFixWusJurLQZRQTLCcN0Jw_rwn5-3OCpGUUK3";

export default function LoginPage() {
  const { signIn, user } = useApp();
  const router = useRouter();
  const supabaseAuth = isSupabaseEnabled();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user) router.replace("/dashboard");
  }, [user, router]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setFormError(null);
    setSubmitting(true);
    try {
      const { error } = await signIn(username, password);
      if (error) {
        setFormError(error);
        return;
      }
      router.push("/dashboard");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="bg-background font-sans text-on-surface flex min-h-screen flex-grow items-center justify-center px-6 py-12 antialiased selection:bg-primary/20 selection:text-primary">
      <div className="w-full max-w-5xl overflow-hidden rounded-[2.5rem] bg-white shadow-xl">
        <div className="debate-gradient flex items-center px-12 py-6">
          <span className="font-headline text-on-primary text-3xl font-black tracking-tight">
            DebateMaster
          </span>
        </div>
        <div className="grid min-h-[500px] grid-cols-1 items-stretch gap-12 p-8 md:grid-cols-2 md:p-12">
          <div className="flex flex-col justify-center">
            <form className="space-y-6" onSubmit={onSubmit}>
              {formError ? (
                <div
                  role="alert"
                  className="border-error/30 bg-error/5 text-error rounded-2xl border px-4 py-3 text-sm font-medium"
                >
                  {formError}
                </div>
              ) : null}
              <div className="group">
                <label className="font-label text-on-surface-variant mb-2 block text-sm font-bold uppercase tracking-widest">
                  {supabaseAuth ? "Email" : "Username"}
                </label>
                <input
                  className="border-outline-variant bg-surface-container focus:ring-primary/40 w-full rounded-full border p-4 px-6 transition-all outline-none focus:bg-white focus:ring-2"
                  placeholder={supabaseAuth ? "you@school.edu" : "CoolDebater42"}
                  value={username}
                  onChange={(e) => {
                    setFormError(null);
                    setUsername(e.target.value);
                  }}
                  type={supabaseAuth ? "email" : "text"}
                  autoComplete={supabaseAuth ? "email" : "username"}
                  required
                />
              </div>
              <div className="group">
                <label className="font-label text-on-surface-variant mb-2 block text-sm font-bold uppercase tracking-widest">
                  Secret Code
                </label>
                <input
                  className="border-outline-variant bg-surface-container focus:ring-primary/40 w-full rounded-full border p-4 px-6 transition-all outline-none focus:bg-white focus:ring-2"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => {
                    setFormError(null);
                    setPassword(e.target.value);
                  }}
                  type="password"
                  autoComplete="current-password"
                  required
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="debate-gradient text-on-primary font-headline w-full rounded-full py-4 text-lg font-bold shadow-lg transition-transform enabled:active:scale-95 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {submitting ? "Signing in…" : "Launch Dashboard"}
              </button>
              <div className="my-8 flex items-center gap-4">
                <div className="bg-outline-variant h-px flex-1" />
                <span className="text-outline text-xs font-bold uppercase tracking-widest">
                  New Here?
                </span>
                <div className="bg-outline-variant h-px flex-1" />
              </div>
              <Link
                href="/signup"
                className="border-primary text-primary font-headline flex w-full items-center justify-center rounded-full border-2 py-4 text-lg font-bold transition-all hover:bg-primary/5"
              >
                Create New Hero
              </Link>
            </form>
          </div>
          <div className="relative hidden overflow-hidden rounded-[2rem] md:block">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              alt="Kids engaging in a friendly debate with AI assistant"
              className="h-full w-full object-cover"
              src={HERO_IMG}
            />
            <div className="bg-primary/10 absolute inset-0 mix-blend-multiply" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
          </div>
        </div>
      </div>
    </main>
  );
}
