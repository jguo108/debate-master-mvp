import type { DebateRepository } from "./repository";
import type { DebateRecord, UserProfile } from "./types";
import { MOCK_USER, SEED_DEBATES } from "./mock-data";

const STORAGE_KEY = "debatemaster_debates_v1";

function loadDebates(): DebateRecord[] {
  if (typeof window === "undefined") return [...SEED_DEBATES];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [...SEED_DEBATES];
    const parsed = JSON.parse(raw) as DebateRecord[];
    return Array.isArray(parsed) ? parsed : [...SEED_DEBATES];
  } catch {
    return [...SEED_DEBATES];
  }
}

function persistDebates(rows: DebateRecord[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(rows));
}

export function createMockRepository(): DebateRepository {
  return {
    async getUserProfile(userId: string): Promise<UserProfile | null> {
      if (userId === MOCK_USER.id) return MOCK_USER;
      return null;
    },

    async listDebates(userId: string): Promise<DebateRecord[]> {
      return loadDebates()
        .filter((d) => d.userId === userId)
        .sort((a, b) => new Date(b.endedAt).getTime() - new Date(a.endedAt).getTime());
    },

    async getDebate(userId: string, debateId: string): Promise<DebateRecord | null> {
      const row = loadDebates().find((d) => d.userId === userId && d.id === debateId);
      return row ?? null;
    },

    async saveDebate(record: DebateRecord): Promise<void> {
      const rows = loadDebates();
      const idx = rows.findIndex((d) => d.id === record.id);
      if (idx >= 0) rows[idx] = record;
      else rows.unshift(record);
      persistDebates(rows);
    },
  };
}
