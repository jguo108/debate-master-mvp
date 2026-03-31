/** Domain types shared by mock + future Supabase implementation */

export type AIModel = "kimi" | "llama" | "mistral";

export type DebateOutcome = "win" | "loss" | "tie" | "forfeit";

export interface DebateMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
}

export interface DebateRecord {
  id: string;
  userId: string;
  topic: string;
  opponentDisplay: string;
  opponentModel: AIModel;
  durationMinutes: number;
  startedAt: string;
  endedAt: string;
  outcome: DebateOutcome;
  score: number;
  judgeReason: string;
  analysis: string;
  league?: string;
  messages: DebateMessage[];
}

export interface UserProfile {
  id: string;
  username: string;
  email: string;
  avatarUrl: string;
  rankLabel: string;
}

export interface DashboardStats {
  debatesCompleted: number;
  victories: number;
  winRatePercent: number;
  averageScore: number;
  weeklyDeltaDebates: number;
  rankLabel: string;
}
