import { NextRequest, NextResponse } from "next/server";
import { triageEmail } from "@/lib/triage";

export const runtime = "nodejs";
export const maxDuration = 30;

// Best-effort per-instance rate limit (resets on cold start — fine for a demo).
const hits = new Map<string, number[]>();
const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 12;

function limited(ip: string): boolean {
  const now = Date.now();
  const arr = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (arr.length >= MAX_PER_WINDOW) return true;
  arr.push(now);
  hits.set(ip, arr);
  return false;
}

export async function POST(req: NextRequest) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (limited(ip)) {
    return NextResponse.json(
      { error: "Rate limit: try again in a minute." },
      { status: 429 }
    );
  }

  let payload: {
    from?: string;
    fromEmail?: string;
    subject?: string;
    body?: string;
  };
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const from = (payload.from ?? "").slice(0, 200);
  const fromEmail = (payload.fromEmail ?? "").slice(0, 200);
  const subject = (payload.subject ?? "").slice(0, 500);
  const body = (payload.body ?? "").slice(0, 8000);
  if (!subject && !body) {
    return NextResponse.json(
      { error: "Email needs a subject or body" },
      { status: 400 }
    );
  }

  try {
    const result = await triageEmail({ from, fromEmail, subject, body });
    return NextResponse.json({ result });
  } catch (err) {
    console.error("triage failed:", err);
    return NextResponse.json(
      { error: "Triage engine unavailable, try again shortly." },
      { status: 502 }
    );
  }
}
