"use client";

import { useEffect, useRef, useState } from "react";
import type { IncomingEmail } from "@/lib/types";

const POLL_EVERY_S = 7;
const TIMEOUT_S = 180;
const BACKDATE_MS = 90_000; // catch mail sent just before "watch" was clicked

type Phase = "idle" | "watching" | "found" | "timeout";

export default function LiveTrial({
  demoAddress,
  onEmails,
}: {
  demoAddress: string;
  onEmails: (emails: IncomingEmail[]) => void;
}) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [copied, setCopied] = useState(false);
  const [elapsed, setElapsed] = useState(0);

  const tickRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const sinceRef = useRef<string>("");
  const seenRef = useRef<Set<string>>(new Set());
  const fetchingRef = useRef(false);

  const stop = () => {
    if (tickRef.current) clearInterval(tickRef.current);
    tickRef.current = null;
  };

  useEffect(() => stop, []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(demoAddress);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard blocked — address is selectable */
    }
  };

  const poll = async () => {
    if (fetchingRef.current) return;
    fetchingRef.current = true;
    try {
      const res = await fetch(
        `/api/poll?since=${encodeURIComponent(sinceRef.current)}`
      );
      if (!res.ok) return;
      const data = (await res.json()) as { emails?: IncomingEmail[] };
      const fresh = (data.emails ?? []).filter(
        (e) => !seenRef.current.has(e.id)
      );
      if (fresh.length > 0) {
        fresh.forEach((e) => seenRef.current.add(e.id));
        onEmails(fresh);
        setPhase("found");
        stop();
      }
    } catch {
      /* transient network error — next tick retries */
    } finally {
      fetchingRef.current = false;
    }
  };

  const start = () => {
    sinceRef.current = new Date(Date.now() - BACKDATE_MS).toISOString();
    setElapsed(0);
    setPhase("watching");
    stop();
    let secs = 0;
    tickRef.current = setInterval(() => {
      secs += 1;
      setElapsed(secs);
      if (secs >= TIMEOUT_S) {
        setPhase("timeout");
        stop();
        return;
      }
      if (secs % POLL_EVERY_S === 2) void poll();
    }, 1000);
    void poll();
  };

  return (
    <div
      id="live"
      className="relative overflow-hidden rounded-2xl border border-radar/25 bg-panel p-5"
    >
      <p className="font-mono text-[11px] tracking-[0.18em] text-dim">
        02 · OR SEND A <span className="text-radar">REAL EMAIL</span> — THE
        INBOX IS LIVE
      </p>

      <div className="mt-4 flex items-stretch gap-2">
        <code className="flex min-w-0 flex-1 items-center overflow-x-auto rounded-xl border border-line bg-night px-3.5 py-3 font-mono text-xs text-radar sm:text-sm">
          {demoAddress}
        </code>
        <button
          onClick={copy}
          className="shrink-0 rounded-xl border border-line bg-panel2 px-4 font-mono text-xs text-ink transition hover:border-radar/50 hover:text-radar focus-visible:outline-2 focus-visible:outline-radar"
        >
          {copied ? "COPIED ✓" : "COPY"}
        </button>
      </div>

      <p className="mt-3 text-xs leading-relaxed text-dim">
        Email it from your own inbox — a quote request, a complaint, anything.
        Then hit watch and see it processed in front of you.
      </p>

      <div className="mt-4">
        {phase === "watching" ? (
          <div className="flex items-center gap-3.5 rounded-xl border border-line bg-night px-4 py-3">
            <span className="relative block size-9 shrink-0 overflow-hidden rounded-full border border-radar/30">
              <span className="radar-sweep absolute inset-0 bg-[conic-gradient(from_0deg,rgba(61,245,166,0.55),transparent_70deg)]" />
              <span className="absolute top-1/2 left-1/2 size-1 -translate-1/2 rounded-full bg-radar" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-mono text-xs text-radar">
                SCANNING MAILBOX<span className="blink">…</span> {elapsed}s
              </span>
              <span className="mt-1 block h-0.5 w-full overflow-hidden rounded bg-panel2">
                <span className="scanline block h-full w-1/4 bg-radar/60" />
              </span>
            </span>
            <button
              onClick={() => {
                setPhase("idle");
                stop();
              }}
              className="shrink-0 font-mono text-[11px] text-dim hover:text-ink"
            >
              STOP
            </button>
          </div>
        ) : (
          <button
            onClick={start}
            className="w-full rounded-xl bg-radar px-4 py-3 text-sm font-semibold text-night transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-radar"
          >
            {phase === "found"
              ? "📡 Got it — watch the feed. Send another?"
              : phase === "timeout"
                ? "Nothing in 3 min (Gmail can lag) — watch again"
                : "I sent it — start watching"}
          </button>
        )}
      </div>

      <p className="mt-3 font-mono text-[10px] leading-relaxed text-dim/80">
        Real mailbox, real IMAP — sent mail is LLM-processed and shown to
        anyone viewing this page. No secrets. Replies are drafted, never sent
        back.
      </p>
    </div>
  );
}
