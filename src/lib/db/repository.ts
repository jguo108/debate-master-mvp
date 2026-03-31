import type { DebateRecord, UserProfile } from "./types";

/**
 * Data access boundary — swap `createMockRepository()` for
 * `createSupabaseRepository(client)` when wiring Supabase + Vercel.
 */
export interface DebateRepository {
  getUserProfile(userId: string): Promise<UserProfile | null>;
  listDebates(userId: string): Promise<DebateRecord[]>;
  getDebate(userId: string, debateId: string): Promise<DebateRecord | null>;
  saveDebate(record: DebateRecord): Promise<void>;
}
