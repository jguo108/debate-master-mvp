/**
 * Shared checks for when the app should use Supabase (URL, anon key, feature flag).
 * Keep in sync with middleware and any code that creates Supabase clients.
 */
export function isSupabaseEnabled(): boolean {
  return (
    process.env.NEXT_PUBLIC_USE_SUPABASE === "true" &&
    !!process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() &&
    !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim()
  );
}

export function requireSupabaseEnv(): {
  url: string;
  anonKey: string;
} {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  if (!url || !anonKey) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY. Copy .env.example to .env.local and set values from the Supabase dashboard.",
    );
  }
  return { url, anonKey };
}
