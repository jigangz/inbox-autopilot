export type Category = "inquiry" | "complaint" | "booking" | "spam" | "other";
export type Urgency = "low" | "medium" | "high";

export interface IncomingEmail {
  id: string;
  from: string;
  fromEmail: string;
  subject: string;
  body: string;
  receivedAt: string; // ISO
  source: "sample" | "live";
}

export interface ExtractedFields {
  name: string | null;
  email: string | null;
  phone: string | null;
  service: string | null;
  budget: string | null;
  timeline: string | null;
}

export interface TriageResult {
  category: Category;
  urgency: Urgency;
  summary: string;
  extracted: ExtractedFields;
  draftReply: string | null;
  alert: boolean;
  alertReason: string | null;
  confidence: number; // 0..1
}

export type StepId =
  | "received"
  | "classified"
  | "extracted"
  | "drafted"
  | "logged"
  | "alerted";

export interface ProcessedEmail {
  email: IncomingEmail;
  result: TriageResult;
}

export const CATEGORY_META: Record<
  Category,
  { label: string; color: string; emoji: string }
> = {
  inquiry: { label: "New lead", color: "lead", emoji: "💰" },
  complaint: { label: "Complaint", color: "urgent", emoji: "🔥" },
  booking: { label: "Booking", color: "booking", emoji: "📅" },
  spam: { label: "Spam", color: "spam", emoji: "🗑️" },
  other: { label: "Other", color: "other", emoji: "📩" },
};
