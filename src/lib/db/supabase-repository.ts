import type { SupabaseClient } from "@supabase/supabase-js";
import type { DebateRepository } from "./repository";
import type { DebateMessage, DebateRecord, UserProfile } from "./types";

type ProfileRow = {
  id: string;
  username: string;
  email: string;
  avatar_url: string;
  rank_label: string;
};

type DebateRow = {
  id: string;
  user_id: string;
  topic: string;
  opponent_display: string;
  opponent_model: string;
  duration_minutes: number;
  started_at: string;
  ended_at: string;
  outcome: string;
  score: number;
  judge_reason: string;
  analysis: string;
  league: string | null;
  messages: unknown;
};

function mapProfileRow(row: ProfileRow): UserProfile {
  return {
    id: row.id,
    username: row.username,
    email: row.email,
    avatarUrl: row.avatar_url,
    rankLabel: row.rank_label,
  };
}

function parseMessages(raw: unknown): DebateMessage[] {
  if (!Array.isArray(raw)) return [];
  const out: DebateMessage[] = [];
  for (const item of raw) {
    if (
      item &&
      typeof item === "object" &&
      "id" in item &&
      "role" in item &&
      "content" in item &&
      "createdAt" in item
    ) {
      const m = item as Record<string, unknown>;
      out.push({
        id: String(m.id),
        role: m.role === "assistant" ? "assistant" : "user",
        content: String(m.content),
        createdAt: String(m.createdAt),
      });
    }
  }
  return out;
}

function mapDebateRow(row: DebateRow): DebateRecord {
  return {
    id: row.id,
    userId: row.user_id,
    topic: row.topic,
    opponentDisplay: row.opponent_display,
    opponentModel: row.opponent_model as DebateRecord["opponentModel"],
    durationMinutes: row.duration_minutes,
    startedAt: row.started_at,
    endedAt: row.ended_at,
    outcome: row.outcome as DebateRecord["outcome"],
    score: Number(row.score),
    judgeReason: row.judge_reason,
    analysis: row.analysis,
    league: row.league ?? undefined,
    messages: parseMessages(row.messages),
  };
}

function recordToRow(
  record: DebateRecord,
): Omit<DebateRow, "messages"> & { messages: DebateMessage[] } {
  return {
    id: record.id,
    user_id: record.userId,
    topic: record.topic,
    opponent_display: record.opponentDisplay,
    opponent_model: record.opponentModel,
    duration_minutes: record.durationMinutes,
    started_at: record.startedAt,
    ended_at: record.endedAt,
    outcome: record.outcome,
    score: record.score,
    judge_reason: record.judgeReason,
    analysis: record.analysis,
    league: record.league ?? null,
    messages: record.messages,
  };
}

export function createSupabaseRepository(
  client: SupabaseClient,
): DebateRepository {
  return {
    async getUserProfile(userId: string): Promise<UserProfile | null> {
      const { data, error } = await client
        .from("profiles")
        .select("id, username, email, avatar_url, rank_label")
        .eq("id", userId)
        .maybeSingle();

      if (error) {
        console.error("[debates] getUserProfile", error.message);
        return null;
      }
      if (!data) return null;
      return mapProfileRow(data as ProfileRow);
    },

    async listDebates(userId: string): Promise<DebateRecord[]> {
      const { data, error } = await client
        .from("debates")
        .select("*")
        .eq("user_id", userId)
        .order("ended_at", { ascending: false });

      if (error) {
        console.error("[debates] listDebates", error.message);
        return [];
      }
      if (!data?.length) return [];
      return (data as DebateRow[]).map(mapDebateRow);
    },

    async getDebate(
      userId: string,
      debateId: string,
    ): Promise<DebateRecord | null> {
      const { data, error } = await client
        .from("debates")
        .select("*")
        .eq("user_id", userId)
        .eq("id", debateId)
        .maybeSingle();

      if (error) {
        console.error("[debates] getDebate", error.message);
        return null;
      }
      if (!data) return null;
      return mapDebateRow(data as DebateRow);
    },

    async saveDebate(record: DebateRecord): Promise<void> {
      const row = recordToRow(record);
      const now = new Date().toISOString();
      const { error } = await client.from("debates").upsert(
        {
          ...row,
          updated_at: now,
        },
        { onConflict: "id" },
      );

      if (error) {
        console.error("[debates] saveDebate", error.message);
        throw new Error(error.message);
      }
    },
  };
}
