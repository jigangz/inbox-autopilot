import Autopilot from "@/components/Autopilot";

const DEMO_ADDRESS =
  process.env.NEXT_PUBLIC_DEMO_ADDRESS ?? "demo-inbox@example.com";

const PIPELINE = [
  ["📥", "Email arrives"],
  ["🧠", "Classified + urgency"],
  ["🔎", "Fields extracted"],
  ["✍️", "Reply drafted"],
  ["📇", "CRM + 🔔 alert"],
] as const;

export default function Home() {
  return (
    <div className="flex flex-1 flex-col">
      {/* top bar */}
      <nav className="mx-auto flex w-full max-w-6xl items-center gap-3 px-4 py-5 sm:px-6">
        <span className="font-mono text-sm font-bold tracking-[0.22em] text-ink">
          INBOX<span className="text-radar">AUTOPILOT</span>
        </span>
        <span className="ml-auto hidden items-center gap-2 font-mono text-[10px] tracking-wider text-dim sm:flex">
          <span className="led inline-block size-1.5 rounded-full bg-radar text-radar" />
          TRIAGE ENGINE ONLINE
        </span>
        <a
          href="https://github.com/jigangz/inbox-autopilot"
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-lg border border-line px-3 py-1.5 font-mono text-[11px] text-dim transition hover:border-radar/50 hover:text-radar"
        >
          GITHUB ↗
        </a>
      </nav>

      {/* hero */}
      <header className="mx-auto w-full max-w-6xl px-4 pt-12 pb-14 sm:px-6 sm:pt-20">
        <p className="inline-flex items-center gap-2 rounded-full border border-radar/30 bg-radar/5 px-3 py-1 font-mono text-[10px] tracking-[0.18em] text-radar">
          <span className="led inline-block size-1.5 rounded-full bg-radar text-radar" />
          LIVE DEMO — AI EMAIL OPERATIONS
        </p>
        <h1
          className="mt-6 max-w-3xl text-5xl leading-[1.04] font-semibold text-ink sm:text-7xl"
          style={{ fontFamily: "var(--font-clash)" }}
        >
          Your inbox,
          <br />
          on <span className="text-radar">autopilot</span>.
        </h1>
        <p className="mt-6 max-w-xl text-base leading-relaxed text-dim sm:text-lg">
          Every incoming email gets classified, answered with a draft in your
          voice, logged to your CRM, and escalated to your phone when it&apos;s
          urgent — in seconds, before you&apos;ve even read it.
        </p>

        <div className="mt-8 flex flex-wrap gap-3">
          <a
            href="#demo"
            className="rounded-xl bg-radar px-5 py-3 text-sm font-semibold text-night transition hover:brightness-110"
          >
            Try the live demo ↓
          </a>
          <a
            href="#live"
            className="rounded-xl border border-line px-5 py-3 text-sm font-medium text-ink transition hover:border-radar/50 hover:text-radar"
          >
            Send it a real email
          </a>
        </div>

        {/* instrument strip */}
        <dl className="mt-12 grid max-w-2xl grid-cols-1 gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-3">
          {[
            ["< 10 s", "from received to reply drafted"],
            ["21×", "more likely to win a lead answering in 5 min"],
            ["0", "emails slip through unread"],
          ].map(([big, small]) => (
            <div key={small} className="bg-panel px-5 py-4">
              <dt className="sr-only">{small}</dt>
              <dd
                className="text-2xl font-semibold text-radar"
                style={{ fontFamily: "var(--font-clash)" }}
              >
                {big}
              </dd>
              <dd className="mt-1 text-xs leading-relaxed text-dim">{small}</dd>
            </div>
          ))}
        </dl>
      </header>

      {/* pipeline strip */}
      <div className="mx-auto mb-10 w-full max-w-6xl px-4 sm:px-6">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-2 rounded-xl border border-line bg-panel/60 px-4 py-3 font-mono text-[11px] text-dim">
          {PIPELINE.map(([icon, label], i) => (
            <span key={label} className="flex items-center gap-2">
              <span>
                {icon} {label}
              </span>
              {i < PIPELINE.length - 1 && (
                <span className="text-radar/60">→</span>
              )}
            </span>
          ))}
        </div>
      </div>

      <main className="pb-20">
        <Autopilot demoAddress={DEMO_ADDRESS} />
      </main>

      {/* CTA footer */}
      <footer className="border-t border-line bg-panel/40">
        <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6">
          <h2
            className="max-w-xl text-3xl font-semibold text-ink sm:text-4xl"
            style={{ fontFamily: "var(--font-clash)" }}
          >
            Want this on <span className="text-radar">your</span> inbox?
          </h2>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-dim sm:text-base">
            This demo runs on a real Gmail inbox over IMAP. The same pipeline
            plugs into Outlook, HubSpot, Notion, Google Sheets, Slack or SMS —
            as an n8n workflow or a small custom API. Your tone, your rules,
            human approval on every send.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <a
              href="mailto:zjg0907008@gmail.com?subject=Inbox%20Autopilot%20for%20my%20business"
              className="rounded-xl bg-radar px-5 py-3 text-sm font-semibold text-night transition hover:brightness-110"
            >
              Get this built → zjg0907008@gmail.com
            </a>
            <a
              href="https://github.com/jigangz/inbox-autopilot"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-xl border border-line px-5 py-3 text-sm font-medium text-ink transition hover:border-radar/50 hover:text-radar"
            >
              Source on GitHub
            </a>
          </div>
          <p className="mt-10 text-xs leading-relaxed text-dim">
            Built by <span className="text-ink">Harry Zhou</span> — full-stack
            &amp; ML engineer, Vancouver. More live demos:{" "}
            <a
              href="https://github.com/jigangz/ask-your-docs"
              target="_blank"
              rel="noopener noreferrer"
              className="text-radar underline decoration-radar/40 underline-offset-2 hover:decoration-radar"
            >
              Ask Your Docs
            </a>{" "}
            (document Q&amp;A with citations).
          </p>
          <p className="mt-3 font-mono text-[10px] leading-relaxed text-dim/70">
            Next.js 15 · GPT-OSS 120B on Groq · schema-validated triage ·
            live IMAP ingestion · prompt-injection hardened · human-in-the-loop
            drafts (never auto-sends) · Northshore Plumbing is fictional
          </p>
        </div>
      </footer>
    </div>
  );
}
