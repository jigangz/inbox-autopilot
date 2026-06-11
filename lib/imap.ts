import { ImapFlow } from "imapflow";
import { simpleParser } from "mailparser";
import type { IncomingEmail } from "./types";

const MAX_RESULTS = 5;
const MAX_SOURCE_BYTES = 300_000;
const MAX_BODY_CHARS = 4000;

/**
 * Fetch emails sent to the demo alias (e.g. you+autopilot@gmail.com) that
 * arrived after `since`. Read-only: never marks anything seen, never touches
 * mail that isn't addressed to the alias.
 */
export async function fetchAliasEmails(since: Date): Promise<IncomingEmail[]> {
  const host = process.env.IMAP_HOST ?? "imap.gmail.com";
  const port = Number(process.env.IMAP_PORT ?? 993);
  const user = process.env.IMAP_USER;
  const pass = process.env.IMAP_PASS;
  const alias = process.env.DEMO_ALIAS;
  if (!user || !pass || !alias) {
    throw new Error("IMAP_USER / IMAP_PASS / DEMO_ALIAS must be set");
  }

  const client = new ImapFlow({
    host,
    port,
    secure: true,
    auth: { user, pass },
    logger: false,
  });

  const out: IncomingEmail[] = [];
  await client.connect();
  try {
    const lock = await client.getMailboxLock("INBOX", { readOnly: true });
    try {
      // IMAP SINCE is whole-day granular; precise cutoff applied below.
      const uids = await client.search(
        { since, to: alias },
        { uid: true }
      );
      if (!uids || uids.length === 0) return [];

      const recent = uids.sort((a, b) => a - b).slice(-MAX_RESULTS);
      for await (const msg of client.fetch(
        recent,
        {
          envelope: true,
          internalDate: true,
          source: { start: 0, maxLength: MAX_SOURCE_BYTES },
        },
        { uid: true }
      )) {
        const received = new Date(msg.internalDate ?? Date.now());
        if (received.getTime() <= since.getTime()) continue;

        let text = "";
        try {
          const parsed = await simpleParser(msg.source as Buffer);
          text = (parsed.text ?? "").trim();
          if (!text && parsed.html) {
            text = String(parsed.html)
              .replace(/<style[\s\S]*?<\/style>/gi, " ")
              .replace(/<[^>]+>/g, " ")
              .replace(/\s+/g, " ")
              .trim();
          }
        } catch {
          text = "";
        }
        if (!text) text = "(no readable text body)";

        const fromAddr = msg.envelope?.from?.[0];
        out.push({
          id: `live-${msg.uid}`,
          from: fromAddr?.name || fromAddr?.address || "Unknown sender",
          fromEmail: fromAddr?.address ?? "unknown",
          subject: msg.envelope?.subject || "(no subject)",
          body: text.slice(0, MAX_BODY_CHARS),
          receivedAt: received.toISOString(),
          source: "live",
        });
      }
    } finally {
      lock.release();
    }
  } finally {
    await client.logout().catch(() => {});
  }

  return out.sort(
    (a, b) =>
      new Date(a.receivedAt).getTime() - new Date(b.receivedAt).getTime()
  );
}
