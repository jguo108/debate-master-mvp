"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useApp } from "@/contexts/app-provider";

export function RequireAuth({ children }: { children: React.ReactNode }) {
  const { user, loading } = useApp();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!user) router.replace("/login");
  }, [user, loading, router]);

  if (loading) {
    return (
      <div
        className="bg-background flex min-h-screen items-center justify-center"
        aria-busy="true"
        aria-live="polite"
      >
        <p className="text-on-surface-variant font-headline text-sm font-bold uppercase tracking-widest">
          Loading…
        </p>
      </div>
    );
  }

  if (!user) return null;
  return <>{children}</>;
}
