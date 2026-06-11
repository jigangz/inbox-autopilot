import { NextRequest, NextResponse } from "next/server";
import { fetchAliasEmails } from "@/lib/imap";

export const runtime = "nodejs";
export const maxDuration = 30;

const MAX_LOOKBACK_MS = 10 * 60_000; // never surface mail older than 10 min

export async function GET(req: NextRequest) {
  const sinceParam = req.nextUrl.searchParams.get("since");
  const sinceMs = sinceParam ? Date.parse(sinceParam) : NaN;
  if (Number.isNaN(sinceMs)) {
    return NextResponse.json(
      { error: "since=<ISO timestamp> is required" },
      { status: 400 }
    );
  }

  const floor = Date.now() - MAX_LOOKBACK_MS;
  const since = new Date(Math.max(sinceMs, floor));

  try {
    const emails = await fetchAliasEmails(since);
    return NextResponse.json({ emails });
  } catch (err) {
    console.error("poll failed:", err);
    return NextResponse.json(
      { error: "Mailbox check failed, retrying…" },
      { status: 502 }
    );
  }
}
