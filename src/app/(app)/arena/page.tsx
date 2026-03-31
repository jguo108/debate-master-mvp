import { Suspense } from "react";
import { ArenaClient } from "./arena-client";

export default function ArenaPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[40vh] items-center justify-center px-6">
          <p className="text-on-surface-variant font-headline text-sm font-bold uppercase tracking-widest">
            Loading arena…
          </p>
        </div>
      }
    >
      <ArenaClient />
    </Suspense>
  );
}
