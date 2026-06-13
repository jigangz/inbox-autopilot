# Inbox Autopilot — the n8n version 🔁

The [Inbox Autopilot app](../README.md) one folder up is a Next.js service I wrote by hand. **This folder is the same triage engine rebuilt as an importable n8n workflow** — for clients who already live in n8n / Make / Zapier and want the automation to run inside their stack, on their credentials, with no app to host.

Same brain, two bodies: a coded service *or* a no-code flow. Pick whichever fits the client.

![n8n canvas](./canvas.svg)

## What the flow does

```
Gmail (new email)
   → Normalize + run_id            one flat record per email
   → Dedup lookup (Sheets)         already processed this message-id? skip it
   → Groq triage  (1 JSON call)    category · urgency · extracted fields · summary · draft · alert
   → Validate + business rules     same clamps as the app; bad JSON → error queue, never dropped
   → Spam?  ── yes → log & stop
        └ no →
            → Append CRM row        status = needs_review
            → Create Gmail DRAFT    written, NEVER sent — a human approves every outbound
            → Urgent + real? → Slack ping to the owner
```

A separate safety net catches any node that throws and writes it to an **error review queue** + pings Ops, so nothing fails silently.

## Why it's built the way it is

| Concern | How the flow handles it |
|---|---|
| **Idempotency** | Dedup key = Gmail `message-id`, looked up in the CRM sheet before any work. A re-run never double-replies or double-logs. |
| **Human-in-the-loop** | The AI *drafts*; it never sends. Every reply waits in Gmail Drafts for one-click approval. Spam is dropped, not answered. |
| **No silent failure** | A non-spam email always leaves a draft (fallback holding reply if the model returns none). Bad JSON / API errors route to the error queue + Slack. |
| **Retries** | The Groq call retries 3× with backoff before it's treated as a failure. |
| **Least privilege / secrets** | No keys in the JSON — every node references a named n8n credential you create. |
| **Prompt-injection** | The email body is passed as untrusted data; the system prompt instructs the model to triage manipulation attempts as spam (same hardening as the app). |

## Import & run

1. **n8n → Workflows → Import from File** → `inbox-autopilot.workflow.json`.
2. Create four credentials and re-select them on the highlighted nodes:
   - **Gmail OAuth2** (`Gmail account`) — trigger + draft
   - **HTTP Header Auth** (`Groq API (Bearer key)`) — header `Authorization` = `Bearer <your groq key>`
   - **Google Sheets OAuth2** (`Google Sheets account`)
   - **Slack API** (`Slack account`)
3. Replace the placeholders: `REPLACE_SHEET_ID` (your spreadsheet), `REPLACE_SLACK_CHANNEL` / `REPLACE_OPS_CHANNEL` (channel names).
4. Create three tabs in the sheet: **`crm`**, **`spam_log`**, **`error_queue`** (first row = header; the nodes auto-map fields, so a header row like `run_id, msg_id, from_email, subject, category, urgency, summary, draft_reply, alert, confidence, status` is enough).
5. Send yourself a test email, run once, then flip the trigger **Active**.

> ⚠️ **Honest status:** this JSON is hand-authored to be import-correct and is **structurally validated** (every connection resolves, error outputs wired, retries set) — but it has **not yet been run end-to-end inside a live n8n instance**. Gmail-trigger output field names and node `typeVersion`s vary by n8n release, so on first import you may need to re-pick a credential or nudge a field expression. Treat it as a production-shaped starting point, not a turnkey black box. See [`runbook.md`](./runbook.md) for the operate-it checklist.

## Files

| File | What |
|---|---|
| `inbox-autopilot.workflow.json` | the importable workflow (16 functional nodes + 4 annotated sections) |
| `runbook.md` | on-call runbook: failure modes, how to read the error queue, how to reprocess |
| `canvas.svg` | the diagram above |

---

The hosted-app version (live demo, real Gmail IMAP, dashboard) lives in the [parent repo](../README.md).
