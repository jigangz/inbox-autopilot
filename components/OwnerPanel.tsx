"use client";

import { useState } from "react";
import type { FeedItem } from "./Autopilot";

const URG_CLS: Record<string, string> = {
  high: "text-coral border-coral/40 bg-coral/10",
  medium: "text-amber border-amber/40 bg-amber/10",
  low: "text-dim border-line bg-panel2",
};

function timeOf(iso: string) {
  return new Date(iso).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function OwnerPanel({ items }: { items: FeedItem[] }) {
  const [openDraft, setOpenDraft] = useState<string | null>(null);

  // chronological: oldest first reads naturally in a CRM
  const done = [...items].reverse();

  const alerts = done.filter((i) => i.result?.alert && i.revealed >= 6);
  const crmRows = done.filter(
    (i) => i.result && i.result.category !== "spam" && i.revealed >= 5
  );
  const drafts = done.filter((i) => i.result?.draftReply && i.revealed >= 4);
  const spamCount = done.filter(
    (i) => i.result?.category === "spam" && i.revealed >= 5
  ).length;

  return (
    <div className="flex flex-col gap-4">
      {/* urgent alerts */}
      <section className="rounded-2xl border border-line bg-panel p-5">
        <h3 className="font-mono text-[11px] tracking-[0.18em] text-dim">
          URGENT ALERTS{" "}
          <span className="text-coral">{alerts.length > 0 && `· ${alerts.length}`}</span>
        </h3>
        {alerts.length === 0 ? (
          <p className="mt-3 text-sm text-dim">
            No fires right now. High-urgency emails ping the owner&apos;s phone
            instantly.
          </p>
        ) : (
          <div className="mt-3 flex flex-col gap-2.5">
            {alerts.map((a) => (
              <div
                key={a.email.id}
                className="alert-flash rounded-xl border border-coral/50 bg-coral/10 px-4 py-3"
              >
                <div className="flex items-center gap-2">
                  <span className="led inline-block size-2 rounded-full bg-coral text-coral" />
                  <p className="text-sm font-semibold text-ink">
                    CALL NOW — {a.result!.extracted.name ?? a.email.from}
                  </p>
                  <span className="ml-auto font-mono text-[10px] text-dim">
                    {timeOf(a.email.receivedAt)}
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-ink/90">
                  {a.result!.alertReason ?? a.result!.summary}
                </p>
                <p className="mt-1.5 font-mono text-[10px] text-dim">
                  delivered via SMS + Slack · simulated in this demo
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* CRM table */}
      <section className="rounded-2xl border border-line bg-panel p-5">
        <h3 className="font-mono text-[11px] tracking-[0.18em] text-dim">
          CRM — AUTO-LOGGED
        </h3>
        {crmRows.length === 0 ? (
          <p className="mt-3 text-sm text-dim">
            Every real customer email becomes a row here — name, need, budget,
            urgency. No copy-pasting.
          </p>
        ) : (
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-105 border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-line font-mono text-[10px] tracking-wider text-dim">
                  <th className="py-2 pr-3 font-medium">LEAD</th>
                  <th className="py-2 pr-3 font-medium">NEED</th>
                  <th className="py-2 pr-3 font-medium">BUDGET</th>
                  <th className="py-2 pr-3 font-medium">URGENCY</th>
                  <th className="py-2 font-medium">NEXT STEP</th>
                </tr>
              </thead>
              <tbody>
                {crmRows.map((r) => {
                  const res = r.result!;
                  return (
                    <tr
                      key={r.email.id}
                      className="row-flash border-b border-line/60 align-top"
                    >
                      <td className="py-2.5 pr-3">
                        <span className="font-medium text-ink">
                          {res.extracted.name ?? r.email.from}
                        </span>
                        {res.extracted.phone && (
                          <span className="block font-mono text-[10px] text-dim">
                            {res.extracted.phone}
                          </span>
                        )}
                      </td>
                      <td className="max-w-44 py-2.5 pr-3 text-dim">
                        {res.extracted.service ?? res.summary}
                      </td>
                      <td className="py-2.5 pr-3 font-mono text-dim">
                        {res.extracted.budget ?? "—"}
                      </td>
                      <td className="py-2.5 pr-3">
                        <span
                          className={`inline-flex rounded-md border px-1.5 py-0.5 font-mono text-[10px] ${URG_CLS[res.urgency]}`}
                        >
                          {res.urgency.toUpperCase()}
                        </span>
                      </td>
                      <td className="py-2.5 text-dim">
                        {res.alert
                          ? "📞 Call now"
                          : res.draftReply
                            ? "Review draft"
                            : "—"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        {spamCount > 0 && (
          <p className="mt-3 font-mono text-[11px] text-dim">
            🗑️ {spamCount} spam filtered silently — never hit the inbox
          </p>
        )}
      </section>

      {/* drafts */}
      <section className="rounded-2xl border border-line bg-panel p-5">
        <h3 className="font-mono text-[11px] tracking-[0.18em] text-dim">
          DRAFT REPLIES — AWAITING APPROVAL
        </h3>
        {drafts.length === 0 ? (
          <p className="mt-3 text-sm text-dim">
            AI writes the reply in the owner&apos;s voice; a human taps approve.
            Nothing sends itself.
          </p>
        ) : (
          <div className="mt-3 flex flex-col gap-2.5">
            {drafts.map((d, idx) => {
              const open =
                openDraft === d.email.id || (openDraft === null && idx === 0);
              return (
                <div
                  key={d.email.id}
                  className="step-in overflow-hidden rounded-xl border border-line bg-panel2"
                >
                  <button
                    onClick={() =>
                      setOpenDraft(open && openDraft !== null ? "" : d.email.id)
                    }
                    className="flex w-full items-center gap-2 px-4 py-3 text-left focus-visible:outline-2 focus-visible:outline-radar"
                  >
                    <span className="text-sm" aria-hidden>
                      ✉️
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-xs font-medium text-ink">
                        To: {d.result!.extracted.name ?? d.email.from}
                      </span>
                      <span className="block truncate text-[11px] text-dim">
                        Re: {d.email.subject}
                      </span>
                    </span>
                    <span className="font-mono text-[10px] text-dim">
                      {open ? "▾" : "▸"}
                    </span>
                  </button>
                  {open && (
                    <div className="border-t border-line px-4 py-3">
                      <p className="text-xs leading-relaxed whitespace-pre-line text-ink/90">
                        {d.result!.draftReply}
                      </p>
                      <div className="mt-3 flex items-center gap-2">
                        <button
                          disabled
                          title="Demo never auto-sends — in production the owner taps this"
                          className="cursor-not-allowed rounded-lg bg-radar/20 px-3 py-1.5 font-mono text-[11px] text-radar/70"
                        >
                          APPROVE &amp; SEND
                        </button>
                        <span className="font-mono text-[10px] text-dim">
                          human-in-the-loop · drafts only in this demo
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
