"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useApp } from "@/contexts/app-provider";
import { MOCK_AVATAR, modelLabel } from "@/lib/db/mock-data";
import { mockJudgeVerdict, type MockJudgeVerdict } from "@/lib/mock-judge";
import type { AIModel, DebateMessage } from "@/lib/db/types";

const AI_AVATAR_PLACEHOLDER = "smart_toy";

const MOCK_REPLIES = [
  "That is a fair angle. Still, we should weigh long-term consequences against short-term convenience.",
  "Consider the evidence from classrooms where structured practice—not shortcuts—produced durable skills.",
  "Let's stress-test that claim: what happens when access is uneven across communities?",
];

function pad2(n: number) {
  return n.toString().padStart(2, "0");
}

function formatClock(totalSec: number) {
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${pad2(m)}:${pad2(s)}`;
}

type ArenaDebateSessionProps = {
  topic: string;
  model: AIModel;
  durationMin: number;
};

export function ArenaDebateSession({ topic, model, durationMin }: ArenaDebateSessionProps) {
  const router = useRouter();
  const { user, saveDebate } = useApp();

  const durationSeconds = useMemo(() => Math.max(60, durationMin * 60), [durationMin]);

  const opponentName = `${modelLabel(model)} AI`;
  const displayName = user?.username ?? "You";
  const avatarSrc = user?.avatarUrl?.trim() || MOCK_AVATAR;

  const [messages, setMessages] = useState<DebateMessage[]>(() => [
    {
      id: "seed-ai",
      role: "assistant",
      content:
        "If AI writes homework, students lose the opportunity to struggle with complex problems. This struggle is exactly where real learning happens. Without it, we're just creating a generation of people who know how to ask questions but don't understand the answers.",
      createdAt: new Date().toISOString(),
    },
    {
      id: "seed-user",
      role: "user",
      content:
        'I disagree. AI can act as a 24/7 tutor. It doesn\'t just "do" the work; it can explain steps in a way a static textbook can\'t. It levels the playing field for students who can\'t afford private tutors.',
      createdAt: new Date().toISOString(),
    },
  ]);

  const [draft, setDraft] = useState("");
  const [replyIndex, setReplyIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(durationSeconds);
  const [frozen, setFrozen] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const [exitMode, setExitMode] = useState(false);
  const [timedVerdict, setTimedVerdict] = useState<MockJudgeVerdict | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [arenaStart] = useState(() => Date.now());
  const completedRef = useRef(false);
  const messagesRef = useRef(messages);

  const persistMatch = useCallback(
    async (
      payload:
        | { kind: "exit"; messages: DebateMessage[] }
        | { kind: "timed"; messages: DebateMessage[]; verdict: MockJudgeVerdict },
    ) => {
      if (!user) return;
      setSaveError(null);
      const endedAt = new Date().toISOString();
      try {
        if (payload.kind === "exit") {
          await saveDebate({
            id: crypto.randomUUID(),
            userId: user.id,
            topic,
            opponentDisplay: modelLabel(model),
            opponentModel: model,
            durationMinutes: durationMin,
            startedAt: new Date(arenaStart).toISOString(),
            endedAt,
            outcome: "loss",
            score: 4.0,
            judgeReason: "You left the arena before time expired — recorded as a loss.",
            analysis: "Exiting early forfeits the round under tournament rules.",
            league: "Intergalactic Ethics",
            messages: payload.messages,
          });
          return;
        }
        const v = payload.verdict;
        await saveDebate({
          id: crypto.randomUUID(),
          userId: user.id,
          topic,
          opponentDisplay: modelLabel(model),
          opponentModel: model,
          durationMinutes: durationMin,
          startedAt: new Date(arenaStart).toISOString(),
          endedAt,
          outcome: v.outcome,
          score: v.score,
          judgeReason: v.judgeReason,
          analysis: v.analysis,
          league: "Intergalactic Ethics",
          messages: payload.messages,
        });
      } catch (e) {
        setSaveError(
          e instanceof Error ? e.message : "Could not save this debate. Try again or check your connection.",
        );
      }
    },
    [arenaStart, durationMin, model, saveDebate, topic, user],
  );

  const persistMatchRef = useRef(persistMatch);

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  useEffect(() => {
    persistMatchRef.current = persistMatch;
  }, [persistMatch]);

  useEffect(() => {
    if (frozen) return;
    const id = window.setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          window.clearInterval(id);
          const msgs = messagesRef.current;
          const verdict = mockJudgeVerdict(msgs);
          setTimedVerdict(verdict);
          setFrozen(true);
          setShowResult(true);
          void (async () => {
            if (completedRef.current) return;
            completedRef.current = true;
            await persistMatchRef.current({ kind: "timed", messages: msgs, verdict });
          })();
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [frozen]);

  async function handleExit() {
    if (completedRef.current) return;
    completedRef.current = true;
    setFrozen(true);
    setExitMode(true);
    setShowResult(true);
    await persistMatch({ kind: "exit", messages: messagesRef.current });
  }

  function sendArgument() {
    const text = draft.trim();
    if (!text || frozen) return;
    const userMsg: DebateMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: text,
      createdAt: new Date().toISOString(),
    };
    setMessages((m) => [...m, userMsg]);
    setDraft("");
    window.setTimeout(() => {
      const aiMsg: DebateMessage = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: MOCK_REPLIES[replyIndex % MOCK_REPLIES.length],
        createdAt: new Date().toISOString(),
      };
      setReplyIndex((i) => i + 1);
      setMessages((m) => [...m, aiMsg]);
    }, 900);
  }

  return (
    <>
      <main className="mx-auto flex w-full max-w-7xl flex-col gap-8 p-6">
        <div className="grid min-h-0 grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="flex flex-col gap-6 lg:col-span-3">
            <div className="border-outline-variant/50 rounded-lg border bg-white/50 p-4">
              <span className="font-label mb-2 block text-[10px] font-bold tracking-widest text-secondary/60 uppercase">
                Current Tournament: Intergalactic Ethics
              </span>
              <h2 className="font-headline text-on-surface/80 text-lg leading-snug font-bold tracking-tight">
                {topic}
              </h2>
            </div>
            <div className="flex flex-col gap-4">
              <div className="border-outline-variant border-l-primary flex items-center gap-4 rounded-lg border bg-white p-5 shadow-sm border-l-4">
                <div className="relative">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    alt="User"
                    className="bg-surface-container h-14 w-14 rounded-full"
                    src={avatarSrc}
                  />
                  <div className="absolute right-0 bottom-0 h-4 w-4 rounded-full border-2 border-white bg-green-500" />
                </div>
                <div>
                  <h3 className="text-on-surface font-bold">{displayName} (You)</h3>
                  <p className="text-secondary text-xs font-medium tracking-widest uppercase">
                    Proponent
                  </p>
                </div>
              </div>
              <div className="border-outline-variant border-l-secondary flex items-center gap-4 rounded-lg border bg-white p-5 opacity-80 shadow-sm border-l-4">
                <div className="relative">
                  <div className="bg-surface-container flex h-14 w-14 items-center justify-center rounded-full">
                    <span className="material-symbols-outlined text-secondary text-3xl">
                      {AI_AVATAR_PLACEHOLDER}
                    </span>
                  </div>
                </div>
                <div>
                  <h3 className="text-on-surface font-bold">{opponentName}</h3>
                  <p className="text-secondary text-xs font-medium tracking-widest uppercase">
                    Opponent
                  </p>
                </div>
              </div>
              <div className="border-outline/10 bg-on-surface flex flex-col items-center gap-3 rounded-lg border px-6 py-6 text-white shadow-md">
                <div className="flex items-center gap-3">
                  <span
                    className="material-symbols-outlined text-2xl"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    timer
                  </span>
                  <span className="font-label text-xs tracking-widest text-white/60 uppercase">
                    Round Ends In
                  </span>
                </div>
                <span className="font-headline text-4xl font-black tracking-wider tabular-nums">
                  {formatClock(secondsLeft)}
                </span>
              </div>
            </div>
            <div className="flex-grow" />
            <button
              type="button"
              onClick={() => void handleExit()}
              className="border-error/20 text-error hover:bg-error/5 flex w-full items-center justify-center gap-2 rounded-lg border px-4 py-3 text-sm font-bold transition-all"
            >
              <span className="material-symbols-outlined">logout</span>
              <span>Exit Debate</span>
            </button>
          </div>

          <div className="border-outline-variant bg-surface-container flex h-[min(720px,calc(100dvh-10rem))] min-h-[min(320px,calc(100dvh-10rem))] flex-col overflow-hidden rounded-lg border lg:col-span-9">
            <div className="argument-scroll flex min-h-0 flex-1 flex-col space-y-6 overflow-y-auto overflow-x-hidden p-6">
              {messages.map((msg) => {
                const isAi = msg.role === "assistant";
                return (
                  <div
                    key={msg.id}
                    className={`flex max-w-[85%] flex-col ${isAi ? "items-start self-start" : "items-end self-end"}`}
                  >
                    <div
                      className={`mb-2 flex items-center gap-2 ${isAi ? "ml-2" : "mr-2"}`}
                    >
                      <span
                        className={`font-label text-xs font-bold ${isAi ? "text-on-surface-variant" : "text-primary"}`}
                      >
                        {isAi ? opponentName : displayName}
                      </span>
                    </div>
                    <div
                      className={`leading-relaxed ${isAi ? "border-outline-variant bg-white text-on-surface rounded-lg border p-5 shadow-sm" : "bg-primary text-on-primary rounded-lg p-5 shadow-sm"}`}
                    >
                      <p className="font-sans text-base">{msg.content}</p>
                    </div>
                    <span
                      className={`text-on-surface-variant/60 mt-1 text-[10px] font-medium ${isAi ? "ml-2" : "mr-2"}`}
                    >
                      {new Date(msg.createdAt).toLocaleTimeString([], {
                        hour: "numeric",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                );
              })}
              {!frozen &&
              messages.length > 0 &&
              messages[messages.length - 1]?.role === "assistant" ? (
                <div className="my-4 flex justify-center">
                  <div className="border-outline bg-surface-container-highest text-on-surface flex items-center gap-2 rounded-full border px-4 py-1.5">
                    <span className="material-symbols-outlined text-sm">
                      edit_note
                    </span>
                    <span className="text-[10px] font-bold tracking-widest uppercase">
                      Your Turn to Respond
                    </span>
                  </div>
                </div>
              ) : null}
            </div>
            <div className="border-outline-variant shrink-0 border-t bg-white p-6">
              <div className="flex flex-col gap-4">
                <div className="group relative">
                  <textarea
                    className="border-outline-variant bg-surface-container-low text-on-surface placeholder:text-outline focus:border-transparent focus:ring-primary font-sans w-full resize-none rounded-lg border p-5 transition-all focus:ring-2"
                    placeholder="Type your counter-argument here..."
                    rows={3}
                    maxLength={1000}
                    value={draft}
                    disabled={frozen}
                    onChange={(e) => setDraft(e.target.value)}
                  />
                  <div className="absolute right-4 bottom-4 flex items-center gap-2 opacity-40">
                    <span className="text-on-surface-variant font-label text-[10px] font-bold uppercase">
                      {draft.length}/1000 characters
                    </span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex gap-2">
                    <button
                      type="button"
                      title="Add evidence"
                      className="text-secondary hover:bg-surface-container rounded-lg p-2 transition-colors"
                    >
                      <span className="material-symbols-outlined">link</span>
                    </button>
                    <button
                      type="button"
                      title="Use a Logic Card"
                      className="text-secondary hover:bg-surface-container rounded-lg p-2 transition-colors"
                    >
                      <span className="material-symbols-outlined">style</span>
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={sendArgument}
                    disabled={frozen}
                    className="bg-primary font-headline hover:bg-primary/90 flex items-center gap-3 rounded-lg px-8 py-3 font-bold text-white shadow-md transition-all active:scale-95 disabled:opacity-50"
                  >
                    <span>Submit Argument</span>
                    <span className="material-symbols-outlined text-xl">send</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {showResult ? (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="bg-surface-container-lowest max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl p-8 shadow-2xl">
            <h3 className="font-headline text-on-surface mb-2 text-2xl font-extrabold">
              {exitMode ? "Debate exited" : "Time is up!"}
            </h3>
            {exitMode ? (
              <p className="text-secondary mb-6 text-sm">
                You left early — this round is recorded as a loss.
              </p>
            ) : timedVerdict ? (
              <div className="mb-6 space-y-4">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-on-surface-variant font-label text-xs font-bold tracking-widest uppercase">
                    AI judge verdict
                  </span>
                  <span
                    className={`font-headline rounded-full px-4 py-1.5 text-sm font-black tracking-wide uppercase ${
                      timedVerdict.outcome === "win"
                        ? "bg-green-100 text-green-800"
                        : timedVerdict.outcome === "loss"
                          ? "bg-red-100 text-red-800"
                          : "bg-amber-100 text-amber-900"
                    }`}
                  >
                    {timedVerdict.outcome === "win"
                      ? "You win"
                      : timedVerdict.outcome === "loss"
                        ? "You lose"
                        : "Draw"}
                  </span>
                  <span className="text-on-surface-variant text-sm font-bold tabular-nums">
                    {timedVerdict.score.toFixed(1)}/10
                  </span>
                </div>
                <div className="border-outline-variant rounded-lg border bg-white/80 p-4">
                  <p className="text-on-surface-variant font-label mb-2 text-[10px] font-bold tracking-widest uppercase">
                    Reason
                  </p>
                  <p className="text-on-surface text-sm leading-relaxed">{timedVerdict.judgeReason}</p>
                </div>
                <p className="text-secondary text-sm leading-relaxed">{timedVerdict.analysis}</p>
              </div>
            ) : (
              <p className="text-secondary mb-6 text-sm">The AI judge has scored this round.</p>
            )}
            {saveError ? (
              <div
                role="alert"
                className="border-error/30 bg-error/5 text-error mb-6 rounded-xl border px-4 py-3 text-sm font-medium"
              >
                {saveError}
              </div>
            ) : null}
            <div className="space-y-4">
              <Link
                href="/history"
                className="bg-primary text-on-primary block w-full rounded-lg py-3 text-center font-bold"
              >
                View history
              </Link>
              <button
                type="button"
                onClick={() => router.push("/dashboard")}
                className="border-outline-variant text-on-surface w-full rounded-lg border py-3 font-bold"
              >
                Back to dashboard
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
