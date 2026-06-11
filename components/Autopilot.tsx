"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { IncomingEmail, TriageResult } from "@/lib/types";
import { SAMPLES } from "@/lib/samples";
import EmailCard from "./EmailCard";
import OwnerPanel from "./OwnerPanel";
import LiveTrial from "./LiveTrial";

export interface FeedItem {
  email: IncomingEmail;
  result: TriageResult | null;
  error: string | null;
  revealed: number; // pipeline steps shown so far (0..6)
}

const STEP_MS = 620;
const TOTAL_STEPS = 6;
const MAX_FEED = 12;

export default function Autopilot({ demoAddress }: { demoAddress: string }) {
  const [items, setItems] = useState<FeedItem[]>([]);
  const timers = useRef<Map<string, ReturnType<typeof setInterval>>>(new Map());

  useEffect(() => {
    const map = timers.current;
    return () => map.forEach((t) => clearInterval(t));
  }, []);

  const startReveal = useCallback((id: string) => {
    if (timers.current.has(id)) return;
    const t = setInterval(() => {
      setItems((prev) => {
        const it = prev.find((p) => p.email.id === id);
        if (!it || it.revealed >= TOTAL_STEPS) {
          clearInterval(t);
          timers.current.delete(id);
          return prev;
        }
        return prev.map((p) =>
          p.email.id === id ? { ...p, revealed: p.revealed + 1 } : p
        );
      });
    }, STEP_MS);
    timers.current.set(id, t);
  }, []);

  const processEmail = useCallback(
    async (email: IncomingEmail) => {
      setItems((prev) =>
        [{ email, result: null, error: null, revealed: 1 }, ...prev].slice(
          0,
          MAX_FEED
        )
      );
      try {
        const res = await fetch("/api/process", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            from: email.from,
            fromEmail: email.fromEmail,
            subject: email.subject,
            body: email.body,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? `HTTP ${res.status}`);
        setItems((prev) =>
          prev.map((p) =>
            p.email.id === email.id ? { ...p, result: data.result } : p
          )
        );
        startReveal(email.id);
      } catch (err) {
        setItems((prev) =>
          prev.map((p) =>
            p.email.id === email.id
              ? {
                  ...p,
                  error:
                    err instanceof Error ? err.message : "Processing failed",
                }
              : p
          )
        );
      }
    },
    [startReveal]
  );

  const injectSample = (key: string) => {
    const def = SAMPLES.find((s) => s.key === key);
    if (!def) return;
    processEmail({
      ...def.email,
      id: `sample-${key}-${Date.now()}`,
      receivedAt: new Date().toISOString(),
      source: "sample",
    });
  };

  return (
    <section id="demo" className="mx-auto w-full max-w-6xl px-4 sm:px-6">
      {/* scenario banner */}
      <div className="mb-8 rounded-xl border border-dashed border-line bg-panel/60 px-5 py-4 font-mono text-xs sm:text-sm leading-relaxed text-dim">
        <span className="text-radar">SCENARIO</span> — This is the inbox of{" "}
        <span className="text-ink">Northshore Plumbing &amp; Heating</span>, a
        fictional North Vancouver company. Play a customer: ask for a quote,
        complain loudly, or spam them. Then watch the owner&apos;s side fill
        itself in.
      </div>

      {/* try controls */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-line bg-panel p-5">
          <p className="font-mono text-[11px] tracking-[0.18em] text-dim">
            01 · INJECT A SAMPLE EMAIL
          </p>
          <div className="mt-4 flex flex-col gap-2.5">
            {SAMPLES.map((s) => (
              <button
                key={s.key}
                onClick={() => injectSample(s.key)}
                className="group flex min-h-12 items-center gap-3 rounded-xl border border-line bg-panel2 px-4 py-3 text-left transition hover:border-radar/50 hover:bg-radar/5 focus-visible:outline-2 focus-visible:outline-radar"
              >
                <span className="text-xl" aria-hidden>
                  {s.emoji}
                </span>
                <span className="flex-1">
                  <span className="block text-sm font-semibold text-ink">
                    {s.label}
                  </span>
                  <span className="block text-xs text-dim">{s.hint}</span>
                </span>
                <span className="font-mono text-xs text-dim transition group-hover:text-radar">
                  RUN ▸
                </span>
              </button>
            ))}
          </div>
        </div>

        <LiveTrial
          demoAddress={demoAddress}
          onEmails={(emails) => emails.forEach(processEmail)}
        />
      </div>

      {/* the two-sided board */}
      <div className="mt-10 grid gap-6 lg:grid-cols-[1.08fr_1fr]">
        <div>
          <header className="mb-4 flex items-center gap-2.5">
            <span className="led inline-block size-2 rounded-full bg-radar text-radar" />
            <h2 className="font-mono text-xs tracking-[0.18em] text-dim">
              LIVE PROCESSING FEED
            </h2>
            <span className="ml-auto font-mono text-[11px] text-dim">
              {items.length} processed
            </span>
          </header>

          {items.length === 0 ? (
            <div className="flex min-h-56 items-center justify-center rounded-2xl border border-dashed border-line bg-panel/40 px-6 text-center">
              <p className="max-w-xs text-sm leading-relaxed text-dim">
                Quiet in here. Inject a sample on the left — or email the live
                inbox — and watch the pipeline run.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {items.map((it) => (
                <EmailCard key={it.email.id} item={it} />
              ))}
            </div>
          )}
        </div>

        <div>
          <header className="mb-4 flex items-center gap-2.5">
            <span className="led inline-block size-2 rounded-full bg-sky2 text-sky2" />
            <h2 className="font-mono text-xs tracking-[0.18em] text-dim">
              WHAT THE OWNER GETS
            </h2>
          </header>
          <OwnerPanel items={items} />
        </div>
      </div>
    </section>
  );
}
