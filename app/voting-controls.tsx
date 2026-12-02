"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { EMOJIS, emojiGlyph } from "@/lib/emojis";

export function VotingControls({ votesRemaining, voteChoices }: { votesRemaining: number | null; voteChoices: readonly string[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [refreshing, startRefresh] = useTransition();
  const [error, setError] = useState("");
  const submitting = useRef(false);

  useEffect(() => {
    const interval = setInterval(() => {
      if (!document.hidden && !submitting.current && !refreshing) router.refresh();
    }, 10000);
    return () => clearInterval(interval);
  }, [router, refreshing]);

  async function vote(emoji: (typeof EMOJIS)[number]) {
    if (!votesRemaining || submitting.current || refreshing) return;
    submitting.current = true;
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/emojis", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ emoji }),
      });
      if (!response.ok && response.status !== 409) {
        const data = await response.json();
        throw new Error(data.error ?? "Could not save your vote.");
      }
      startRefresh(() => router.refresh());
    } catch (error) {
      setError(error instanceof Error ? error.message : "Please try again.");
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }

  const saving = busy || refreshing;
  let status = "Voting is temporarily unavailable.";
  if (saving) {
    status = "Saving…";
  } else if (votesRemaining === 0) {
    status = "Thanks. All 10 votes are in.";
  } else if (votesRemaining !== null) {
    status = `${votesRemaining} ${votesRemaining === 1 ? "vote" : "votes"} left.`;
  }

  return (
    <div className="voting-picker">
      <abbr className="frame-label" title="Client-side rendering">CSR</abbr>
      <div className="emoji-grid" role="group" aria-label="Vote for an emoji">
        {EMOJIS.map((emoji) => {
          const count = voteChoices.filter((choice) => choice === emoji).length;
          const descriptionId = `votes-${emoji}`;
          return (
            <button
              type="button"
              key={emoji}
              className={count > 0 ? "has-votes" : undefined}
              aria-label={`Vote for ${emoji}`}
              aria-describedby={count ? descriptionId : undefined}
              disabled={saving || !votesRemaining}
              onClick={() => void vote(emoji)}
            >
              {emojiGlyph(emoji)}
              {count > 0 && (
                <>
                  <span className="vote-count" aria-hidden="true">×{count}</span>
                  <span className="sr-only" id={descriptionId}>{count} {count === 1 ? "vote" : "votes"} from you</span>
                </>
              )}
            </button>
          );
        })}
      </div>
      <p className="status" role="status">{status}</p>
      {error && <p className="error" role="alert">{error}</p>}
    </div>
  );
}
