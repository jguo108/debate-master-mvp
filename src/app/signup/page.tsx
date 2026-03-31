"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { useApp } from "@/contexts/app-provider";
import { isSupabaseEnabled } from "@/lib/supabase/config";

const HERO_IMG =
  "https://lh3.googleusercontent.com/aida-public/AB6AXuB8HLXyVKV31pMhvUwL5RtRjuYs7BVbDtbLoZ4sbrwkpA3nQMvsFX0TKIGAOVxW2_zSH7lHAFXLp2jgA3tqQWu_Bd6KZjaaUd3BVdn9fmwPnl5cqCd0t_0TdlMe1JvjMc0-qyZWnXwGu9dDNpwn5vAOYV6OpWLWCR_n3bMg4Kid0xPd8rV6kO0CBSeOTbbwhUtFXi_uV1yyyLHlyk7hBg7Mf3lib3PJVKoJwTCz73nFixWusJurLQZRQTLCcN0Jw_rwn5-3OCpGUUK3";

function isEmailConfirmationMessage(message: string) {
  const m = message.toLowerCase();
  return m.includes("check your email") || m.includes("account created");
}

export default function SignupPage() {
  const { signUp, user } = useApp();
  const router = useRouter();
  const supabaseAuth = isSupabaseEnabled();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [formInfo, setFormInfo] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user) router.replace("/dashboard");
  }, [user, router]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setFormError(null);
    setFormInfo(null);
    setSubmitting(true);
    try {
      const { error } = await signUp(username, email, password);
      if (!error) {
        router.push("/dashboard");
        return;
      }
      if (supabaseAuth && isEmailConfirmationMessage(error)) {
        setFormInfo(error);
        return;
      }
      setFormError(error);
    } finally {
      setSubmitting(false);
    }
  }

  const valid = password.length >= 6 && email.includes("@") && username.trim().length > 0;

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
              {formInfo ? (
                <div
                  role="status"
                  className="border-primary/30 bg-primary/5 text-primary rounded-2xl border px-4 py-3 text-sm font-medium"
                >
                  {formInfo}
                </div>
              ) : null}
              <div>
                <label className="font-label text-on-surface-variant mb-2 block text-sm font-bold uppercase tracking-widest">
                  Username
                </label>
                <input
                  className="border-outline-variant bg-surface-container focus:ring-primary/40 w-full rounded-full border p-4 px-6 transition-all outline-none focus:bg-white focus:ring-2"
                  placeholder="Unique username"
                  value={username}
                  onChange={(e) => {
                    setFormError(null);
                    setFormInfo(null);
                    setUsername(e.target.value);
                  }}
                  type="text"
                  autoComplete="username"
                  required
                />
              </div>
              <div>
                <label className="font-label text-on-surface-variant mb-2 block text-sm font-bold uppercase tracking-widest">
                  Email
                </label>
                <input
                  className="border-outline-variant bg-surface-container focus:ring-primary/40 w-full rounded-full border p-4 px-6 transition-all outline-none focus:bg-white focus:ring-2"
                  placeholder="you@school.edu"
                  value={email}
                  onChange={(e) => {
                    setFormError(null);
                    setFormInfo(null);
                    setEmail(e.target.value);
                  }}
                  type="email"
                  autoComplete="email"
                  required
                />
              </div>
              <div>
                <label className="font-label text-on-surface-variant mb-2 block text-sm font-bold uppercase tracking-widest">
                  Password
                </label>
                <input
                  className="border-outline-variant bg-surface-container focus:ring-primary/40 w-full rounded-full border p-4 px-6 transition-all outline-none focus:bg-white focus:ring-2"
                  placeholder="At least 6 characters"
                  value={password}
                  onChange={(e) => {
                    setFormError(null);
                    setFormInfo(null);
                    setPassword(e.target.value);
                  }}
                  type="password"
                  minLength={6}
                  autoComplete="new-password"
                  required
                />
              </div>
              <button
                type="submit"
                disabled={!valid || submitting}
                className="debate-gradient text-on-primary font-headline w-full rounded-full py-4 text-lg font-bold shadow-lg transition-transform enabled:active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting ? "Creating account…" : "Create account"}
              </button>
              <p className="text-on-surface-variant text-center text-sm">
                Already have an account?{" "}
                <Link href="/login" className="text-primary font-bold hover:underline">
                  Launch Dashboard
                </Link>
              </p>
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
