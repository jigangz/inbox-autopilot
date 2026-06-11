"use client";

import type { Category, TriageResult } from "@/lib/types";
import type { FeedItem } from "./Autopilot";

const CAT_CLS: Record<Category, string> = {
  inquiry: "text-radar border-radar/40 bg-radar/10",
  complaint: "text-coral border-coral/40 bg-coral/10",
  booking: "text-sky2 border-sky2/40 bg-sky2/10",
  spam: "text-dim border-line bg-panel2",
  other: "text-amber border-amber/40 bg-amber/10",
};

const CAT_LABEL: Record<Category, string> = {
  inquiry: "NEW LEAD",
  complaint: "COMPLAINT",
  booking: "BOOKING",
  spam: "SPAM",
  other: "OTHER",
};

const URG_CLS: Record<string, string> = {
  high: "text-coral border-coral/40 bg-coral/10",
  medium: "text-amber border-amber/40 bg-amber/10",
  low: "text-dim border-line bg-panel2",
};

function Badge({ cls, children }: { cls: string; children: React.ReactNode }) {
  return (
    <span
      className={`inline-flex items-center rounded-md border px-1.5 py-0.5 font-mono text-[10px] tracking-wider ${cls}`}
    >
      {children}
    </span>
  );
}

function fieldChips(r: TriageResult): string[] {
  const e = r.extracted;
  return (
    [
      e.name && "name",
      e.email && "email",
      e.phone && "phone",
      e.service && "service",
      e.budget && "budget",
      e.timeline && "timeline",
    ] as (string | null)[]
  ).filter(Boolean) as string[];
}

interface Step {
  label: string;
  detail: React.ReactNode;
}

function buildSteps(item: FeedItem): Step[] {
  const r = item.result;
  const time = new Date(item.email.receivedAt).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

  const steps: Step[] = [
    {
      label: "Received",
      detail: (
        <span className="text-dim">
          {time} ·{" "}
          {item.email.source === "live" ? (
            <span className="text-radar">REAL EMAIL via IMAP</span>
          ) : (
            "sample"
          )}
        </span>
      ),
    },
  ];
  if (!r) return steps;

  const fields = fieldChips(r);
  steps.push(
    {
      label: "Classified",
      detail: (
        <span className="inline-flex flex-wrap items-center gap-1.5">
          <Badge cls={CAT_CLS[r.category]}>{CAT_LABEL[r.category]}</Badge>
          <Badge cls={URG_CLS[r.urgency]}>{r.urgency.toUpperCase()}</Badge>
          <span className="text-dim">
            {Math.round(r.confidence * 100)}% sure
          </span>
        </span>
      ),
    },
    {
      label: "Fields extracted",
      detail:
        fields.length > 0 ? (
          <span className="inline-flex flex-wrap gap-1">
            {fields.map((f) => (
              <span
                key={f}
                className="rounded bg-panel2 px-1.5 py-0.5 font-mono text-[10px] text-dim"
              >
                {f}
              </span>
            ))}
          </span>
        ) : (
          <span className="text-dim">nothing worth pulling</span>
        ),
    },
    r.draftReply
      ? {
          label: "Reply drafted",
          detail: (
            <span className="text-dim">
              {r.draftReply.split(/\s+/).length} words — waiting for approval →
            </span>
          ),
        }
      : {
          label: "Draft skipped",
          detail: <span className="text-dim">spam isn&apos;t worth answering</span>,
        },
    r.category === "spam"
      ? {
          label: "Filtered out",
          detail: (
            <span className="text-dim">archived — never hits the owner</span>
          ),
        }
      : {
          label: "Logged to CRM",
          detail: <span className="text-dim">lead row added →</span>,
        },
    r.alert
      ? {
          label: "Owner alerted",
          detail: (
            <span className="text-coral">
              SMS + Slack ping (simulated) — {r.alertReason ?? "urgent"}
            </span>
          ),
        }
      : {
          label: "No alert needed",
          detail: <span className="text-dim">urgency below threshold</span>,
        }
  );
  return steps;
}

export default function EmailCard({ item }: { item: FeedItem }) {
  const steps = buildSteps(item);
  const shown = steps.slice(0, item.revealed);
  const waiting = item.result === null && item.error === null;
  const summaryVisible = item.result && item.revealed >= 2;

  return (
    <article className="card-in overflow-hidden rounded-2xl border border-line bg-panel">
      <header className="border-b border-line px-5 py-4">
        <div className="flex items-baseline justify-between gap-3">
          <p className="truncate text-sm font-semibold text-ink">
            {item.email.from}
            <span className="ml-2 hidden font-mono text-[11px] font-normal text-dim sm:inline">
              &lt;{item.email.fromEmail}&gt;
            </span>
          </p>
          {item.email.source === "live" && (
            <Badge cls="text-radar border-radar/40 bg-radar/10">● LIVE</Badge>
          )}
        </div>
        <p className="mt-0.5 truncate text-sm text-dim">
          {item.email.subject}
        </p>
        <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-dim/80">
          {item.email.body}
        </p>
      </header>

      <div className="px-5 py-4">
        <ol className="flex flex-col gap-2.5">
          {shown.map((s, i) => (
            <li key={s.label} className="step-in flex items-start gap-2.5">
              <span
                className={`mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full font-mono text-[10px] ${
                  i === 0 || item.result
                    ? "bg-radar/15 text-radar"
                    : "bg-panel2 text-dim"
                }`}
              >
                ✓
              </span>
              <div className="min-w-0 text-sm">
                <span className="font-medium text-ink">{s.label}</span>
                <span className="ml-2 text-xs">{s.detail}</span>
              </div>
            </li>
          ))}

          {waiting && (
            <li className="flex items-center gap-2.5 text-sm text-dim">
              <span className="relative mt-0.5 flex size-4 shrink-0 items-center justify-center">
                <span className="absolute size-3 animate-ping rounded-full bg-radar/40" />
                <span className="size-1.5 rounded-full bg-radar" />
              </span>
              Reading &amp; classifying<span className="blink">…</span>
            </li>
          )}

          {item.error && (
            <li className="flex items-center gap-2.5 text-sm text-coral">
              <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full bg-coral/15 font-mono text-[10px]">
                ✕
              </span>
              {item.error}
            </li>
          )}
        </ol>

        {summaryVisible && (
          <p className="step-in mt-3.5 rounded-lg bg-panel2 px-3 py-2 text-xs leading-relaxed text-dim">
            <span className="font-mono text-[10px] tracking-wider text-sky2">
              TL;DR{" "}
            </span>
            {item.result!.summary}
          </p>
        )}
      </div>
    </article>
  );
}
