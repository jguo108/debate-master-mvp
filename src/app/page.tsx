"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useApp } from "@/contexts/app-provider";

export default function Home() {
  const { user, loading } = useApp();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    router.replace(user ? "/dashboard" : "/login");
  }, [user, loading, router]);

  return (
    <div className="bg-background flex min-h-screen items-center justify-center">
      <p className="text-on-surface-variant font-headline text-sm font-bold uppercase tracking-widest">
        Loading…
      </p>
    </div>
  );
}
