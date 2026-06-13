# Runbook — Inbox Autopilot (n8n)

Operate, monitor and recover the email-triage workflow.

## At a glance

| | |
|---|---|
| **Trigger** | Gmail, polled every minute |
| **Cadence** | one execution per new email |
| **Idempotency key** | Gmail `msg_id`, looked up in the `crm` sheet |
| **Side effects** | append CRM/spam/error rows · create Gmail draft · Slack message |
| **Never does** | send an email automatically — drafts only |
| **Stores** | Google Sheet tabs: `crm`, `spam_log`, `error_queue` |

## Data contract (CRM row)

Each non-spam email appends one row:

`run_id` · `msg_id` · `received_at` · `from_name` · `from_email` · `subject` · `category` (inquiry\|complaint\|booking\|other) · `urgency` (low\|medium\|high) · `summary` · `name` · `phone` · `service` · `budget` · `timeline` · `draft_reply` · `alert` · `alert_reason` · `confidence` (0–1) · `status` (`needs_review`) · `processed_at`

## Credentials (create in n8n, never in the JSON)

| Node(s) | Credential type | Name in flow |
|---|---|---|
| Gmail trigger + draft | Gmail OAuth2 | `Gmail account` |
| Groq triage | HTTP Header Auth — `Authorization: Bearer <key>` | `Groq API (Bearer key)` |
| All Sheets nodes | Google Sheets OAuth2 | `Google Sheets account` |
| Slack nodes | Slack API | `Slack account` |

## Daily / on-call checks

1. **`error_queue` tab** — should be empty. Each row = an email that failed triage (bad model JSON, API outage, sheet write error). Columns: `run_id`, `msg_id`, `from_email`, `error`, `failed_at`, `status=needs_human`.
2. **Slack #ops channel** — pipeline-error pings land here in real time.
3. **`crm` rows with `status=needs_review`** — the human work queue: open the matching Gmail draft, edit if needed, send (or discard).

## Failure modes & recovery

| Symptom | Likely cause | Fix |
|---|---|---|
| Row in `error_queue` with `Groq returned non-JSON` | model hiccup / truncation | re-run the execution from the n8n **Executions** list; the retry usually succeeds |
| Many error rows at once | Groq outage or bad/expired API key | check the `Groq API` credential; pause the trigger until the API recovers |
| Same email processed twice | dedup lookup didn't find the prior row | confirm the `crm` sheet has a `msg_id` column and the lookup node points at it |
| No drafts appearing | Gmail credential scope missing `gmail.compose` | re-auth the Gmail credential with compose scope |
| Slack alert never fires | `alert` only true for **high-urgency, real** customers | by design — verify with a high-urgency test email |

## Reprocess a failed email

1. Open **Executions** → find the failed run (or locate it by `run_id` in `error_queue`).
2. Fix the root cause (credential, sheet header, etc.).
3. Use **Retry → Retry from start** on that execution.
4. Delete the row from `error_queue` once the CRM row appears.

## Safe to change

- **Polling interval** — `Gmail: new email` node → Poll Times.
- **Business knowledge / rates / tone** — the `system_prompt` field in `Normalize + run_id`. Keep the JSON schema and the SECURITY clause intact.
- **Alert routing** — swap the Slack node for SMS (Twilio), Teams, or a webhook; the `alert` boolean is the gate.
- **Destinations** — Sheets can be replaced by HubSpot / Airtable / Postgres; keep the `needs_review` status so the human queue still works.

## Do not change without re-testing

- The `Validate + business rules` Code node — it enforces the same clamps as the app (category/urgency whitelist, spam→no draft, alert only when high+real, never-silent draft fallback).
- The error-output wiring on `Groq: triage` and `Validate + business rules` — it's what guarantees no silent drops.
