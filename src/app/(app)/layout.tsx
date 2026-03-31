import { AppHeader } from "@/components/layout/AppHeader";
import { RequireAuth } from "@/components/auth/RequireAuth";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <RequireAuth>
      <div className="bg-background text-on-background flex min-h-screen flex-col">
        <AppHeader />
        {children}
      </div>
    </RequireAuth>
  );
}
