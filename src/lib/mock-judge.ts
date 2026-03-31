import type { DebateMessage, DebateOutcome } from "@/lib/db/types";

export type MockJudgeVerdict = {
  outcome: DebateOutcome;
  judgeReason: string;
  analysis: string;
  score: number;
};

const WIN_REASONS = [
  "Your rebuttals engaged the opponent's core claims directly, and you supported key points with clearer examples than the other side.",
  "The judge favored your line of argument: you stayed on-topic, acknowledged trade-offs, and closed with a stronger synthesis.",
  "You won on structure and impact—your responses advanced the debate while the opponent repeated earlier framing without new evidence.",
];

const LOSS_REASONS = [
  "The opponent's position held up better on balance: your replies did not fully answer their strongest objections within the round.",
  "The judge found the opposing arguments more persuasive overall, especially on feasibility and unintended consequences.",
  "You conceded too much ground without replacing it with a decisive counter—the opponent maintained narrative control through the timer.",
];

const TIE_REASONS = [
  "Both sides presented defensible cases; neither established a clear edge, so the round is scored as a draw.",
  "The judge saw comparable strength in evidence and rebuttal—split decision territory, recorded as a tie.",
  "Arguments were evenly matched: strong openings on both sides with no knockout rebuttal before time expired.",
];

function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]!;
}

/**
 * Heuristic + random "AI judge" for demo use until a real model scores rounds.
 */
export function mockJudgeVerdict(messages: DebateMessage[]): MockJudgeVerdict {
  const userMsgs = messages.filter((m) => m.role === "user");
  const userTurns = userMsgs.length;
  const userChars = userMsgs.reduce((sum, m) => sum + m.content.length, 0);

  // Slight nudge: more participation and substance → somewhat better odds (still mock).
  const bias = (userTurns >= 3 ? 0.12 : 0) + (userChars > 500 ? 0.06 : 0);
  const roll = Math.random() + bias;

  let outcome: DebateOutcome;
  if (roll < 0.4) outcome = "win";
  else if (roll < 0.75) outcome = "loss";
  else outcome = "tie";

  const judgeReason =
    outcome === "win" ? pick(WIN_REASONS) : outcome === "loss" ? pick(LOSS_REASONS) : pick(TIE_REASONS);

  const analysis =
    outcome === "win"
      ? "Strong work anchoring claims and responding directly to the opponent's framing."
      : outcome === "loss"
        ? "Next time, press harder on the weakest premise in the opponent's chain and cite one concrete fact per exchange."
        : "Try opening with a single crisp thesis so the judge can score momentum in a rematch.";

  const rawScore =
    outcome === "win"
      ? 7.4 + Math.random() * 2.1
      : outcome === "loss"
        ? 3.2 + Math.random() * 2.8
        : 5.8 + Math.random() * 1.9;

  return {
    outcome,
    judgeReason,
    analysis,
    score: Math.min(10, Number(rawScore.toFixed(1))),
  };
}
