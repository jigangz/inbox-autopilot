# Inbox Autopilot 📡

**What it does:** every incoming email classified, answered with a draft, logged to a CRM, and escalated when urgent — in seconds, before you've read it.

> There is no hosted copy: you run it on your own computer. The inbox it reads is **real**. Connect a Gmail address, send it an email and watch the page work through it: classified, key fields extracted, a reply drafted in the owner's voice, a CRM row added, and — if it's urgent — an owner alert fired.

## What it shows

| Step | What happens |
|---|---|
| 📥 Received | Real email lands via IMAP (or inject a built-in sample) |
| 🧠 Classified | `inquiry / complaint / booking / spam / other` + urgency + confidence |
| 🔎 Extracted | name, email, phone, service, budget, timeline — only what's literally there |
| ✍️ Drafted | Reply written in the business owner's voice, waiting for human approval |
| 📇 Logged | Lead row appears in the CRM table automatically; spam is silently filtered |
| 🔔 Alerted | High-urgency real customers ping the owner (SMS/Slack — simulated in the demo) |

The page is two-sided on purpose: the left is what happens to the mail, the right is **what the business owner actually receives**.

## Stack

- **Next.js** (App Router, TypeScript, Tailwind v4)
- **Groq — GPT-OSS 120B** for triage: single JSON-schema-validated call (classify + extract + draft)
- **IMAP live ingestion** ([imapflow](https://github.com/postalsys/imapflow) + mailparser) — polls a Gmail plus-alias, read-only
- **Guardrails:** email bodies treated as untrusted data (prompt-injection hardened), schema clamped server-side, rate-limited, drafts are **never auto-sent** — human-in-the-loop by design

## Run it yourself

```bash
npm install
cp .env.example .env.local   # fill in your keys
npm run dev
```

Gmail plus-addressing means mail to `you+autopilot@gmail.com` lands in your normal inbox; the demo only ever reads messages addressed **to that alias**, and never marks anything as read. Use a [Gmail App Password](https://myaccount.google.com/apppasswords), not your real password.

## Two delivery shapes

Same triage engine, shipped two ways — pick whichever fits your stack:

- **This app** — a Next.js service you run yourself: real IMAP ingestion, dashboard, owner's voice drafts.
- **[An n8n workflow →](./n8n)** — the *identical* logic as an importable n8n flow that runs inside **your** stack, on your credentials, no app to host. Gmail → AI triage → CRM · draft · Slack alert, with idempotency, retries, a human-approved draft (never auto-sent) and an error review queue. See the [canvas + runbook](./n8n).

This is a demo I built on my own, not client work. The same pattern fits other setups: inbound channel (Gmail/Outlook/webform) → LLM triage → your systems (HubSpot, Notion, Sheets, Slack, SMS), with human approval on every outbound send.

**Want this on your inbox?** → zjg0907008@gmail.com

---

Built by [Harry Zhou](https://github.com/jigangz) · Vancouver, BC. Another demo: [Ask Your Docs](https://github.com/jigangz/ask-your-docs) — document Q&A with citations that refuses to guess.

*Northshore Plumbing & Heating is a fictional business invented for this demo.*
