"use client";

import { useCallback, useEffect } from "react";
import type { DebateRecord } from "@/lib/db/types";

function outcomeLabel(o: DebateRecord["outcome"]) {
  if (o === "win") return "Victory";
  if (o === "loss" || o === "forfeit") return "Defeat";
  return "Tie";
}

function outcomeBadgeClass(o: DebateRecord["outcome"]) {
  if (o === "win") return "bg-primary/10 text-primary";
  if (o === "loss" || o === "forfeit") return "bg-error/10 text-error";
  return "bg-outline/10 text-on-surface";
}

export function DebateDetailModal({
  debate,
  open,
  onClose,
}: {
  debate: DebateRecord | null;
  open: boolean;
  onClose: () => void;
}) {
  const downloadTranscript = useCallback(() => {
    if (!debate) return;
    const lines = debate.messages.map(
      (m) =>
        `${m.role === "user" ? "You" : debate.opponentDisplay}: ${m.content}`,
    );
    const body = [
      `Topic: ${debate.topic}`,
      `Date: ${new Date(debate.endedAt).toLocaleString()}`,
      `Opponent: ${debate.opponentDisplay}`,
      `Outcome: ${debate.outcome}`,
      "",
      ...lines,
    ].join("\n");
    const blob = new Blob([body], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `debate-${debate.id.slice(0, 8)}-transcript.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }, [debate]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    if (open) window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open || !debate) return null;

  return (
    <div
      className="bg-black/60 fixed inset-0 z-[60] flex items-center justify-center p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-surface-container-lowest flex max-h-[90vh] w-full max-w-4xl flex-col rounded-lg shadow-2xl">
        <div className="border-outline-variant/30 border-b p-8">
          <div className="mb-4 flex items-start justify-between">
            <div>
              <div className="mb-2 flex flex-wrap items-center gap-3">
                <span className="text-primary text-[0.6875rem] font-bold tracking-widest uppercase">
                  Debate Details
                </span>
                <span
                  className={`rounded-full px-3 py-0.5 text-[10px] font-bold uppercase ${outcomeBadgeClass(debate.outcome)}`}
                >
                  {outcomeLabel(debate.outcome)}
                </span>
              </div>
              <h2 className="font-headline text-on-surface text-2xl leading-tight font-extrabold md:text-3xl">
                {debate.topic}
              </h2>
              <p className="text-secondary mt-1 text-sm">
                {new Date(debate.endedAt).toLocaleString()} • vs.{" "}
                {debate.opponentDisplay}
                {debate.league ? ` • ${debate.league}` : ""}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="text-outline hover:bg-surface-container rounded-full p-2 transition-colors"
              aria-label="Close"
            >
              <span className="material-symbols-outlined">close</span>
            </button>
          </div>
          <div className="border-outline-variant/20 bg-primary/5 border-primary/20 mt-6 flex flex-col gap-4 rounded-lg border p-5 md:flex-row md:items-center md:justify-between">
            <div className="flex items-start gap-4">
              <div className="bg-primary/10 flex h-12 w-12 items-center justify-center rounded-full">
                <span className="material-symbols-outlined text-primary text-2xl">
                  gavel
                </span>
              </div>
              <div>
                <p className="text-primary text-xs font-bold tracking-wider uppercase">
                  Judge&apos;s Verdict
                </p>
                <p className="text-on-surface text-sm leading-relaxed font-medium">
                  {debate.analysis}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={downloadTranscript}
              className="bg-primary text-on-primary hover:bg-primary/90 flex shrink-0 items-center justify-center gap-3 rounded-lg px-6 py-3 text-sm font-bold whitespace-nowrap shadow-lg transition-all active:scale-95"
            >
              <span className="material-symbols-outlined text-lg">download</span>
              Download Transcript PDF
            </button>
          </div>
        </div>
        <div className="custom-scrollbar flex-1 space-y-6 overflow-y-auto p-8">
          {debate.messages.length === 0 ? (
            <p className="text-on-surface-variant text-sm">
              No transcript lines were captured for this debate.
            </p>
          ) : (
            debate.messages.map((m) => {
              const mine = m.role === "user";
              return (
                <div
                  key={m.id}
                  className={`flex flex-col ${mine ? "items-end" : "items-start"}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl p-5 shadow-md ${
                      mine
                        ? "bg-primary text-on-primary rounded-tr-none"
                        : "border-outline-variant/30 bg-surface-container text-on-surface rounded-tl-none border shadow-sm"
                    }`}
                  >
                    <div className="mb-2 flex items-center gap-2">
                      <span
                        className={`text-[0.6875rem] font-bold tracking-wider uppercase ${mine ? "opacity-80" : "text-primary"}`}
                      >
                        {mine ? "Me" : `${debate.opponentDisplay} (AI)`}
                      </span>
                      <span
                        className={`text-[10px] opacity-60 ${mine ? "" : "text-secondary"}`}
                      >
                        {new Date(m.createdAt).toLocaleTimeString([], {
                          hour: "numeric",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                    <p className="leading-relaxed">{m.content}</p>
                  </div>
                </div>
              );
            })
          )}
        </div>
        <div className="border-outline-variant/30 border-t p-4 md:hidden">
          <button
            type="button"
            onClick={onClose}
            className="bg-surface-container text-on-surface w-full rounded-lg py-3 font-bold"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
