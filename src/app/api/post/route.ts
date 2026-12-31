import nodemailer from "nodemailer";
import { EMAIL } from "@/lib";

export const runtime = "nodejs";

// Generous, because a whole team may register from one office connection
const LIMIT = 30;
const WINDOW = 10 * 60 * 1000;
/** Recent posts per visitor. Kept in memory only, so it is a brake on floods, not a full defence. */
const recent = new Map<string, number[]>();

const line = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/[\p{Cc}\s]+/gu, " ").trim().slice(0, max) : "");
const refuse = (status: number, reason: string) => Response.json({ ok: false, reason }, { status });

function tooMany(who: string) {
  const now = Date.now();
  for (const [k, times] of recent) if (now - times[times.length - 1] > WINDOW) recent.delete(k);
  const times = (recent.get(who) ?? []).filter((t) => now - t < WINDOW);
  if (times.length >= LIMIT) return true;
  recent.set(who, [...times, now]);
  return false;
}

/** Emails a letter or a registration to Sandbox. Nothing is stored here. */
export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && URL.canParse(origin) && new URL(origin).host !== request.headers.get("host")) return refuse(403, "origin");
  if (Number(request.headers.get("content-length") ?? 0) > 10_000) return refuse(413, "size");
  const data = await request.json().catch(() => null);
  if (!data || typeof data !== "object") return refuse(400, "form");
  // People never see this field, so only a robot fills it in
  if (data.website) return Response.json({ ok: true });

  const email = line(data.email, 254);
  const name = line(data.name, 80);
  if (!/^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/.test(email)) return refuse(400, "email");

  let subject: string;
  let text: string;
  if (data.kind === "letter") {
    const letter = typeof data.text === "string" ? data.text.trim().slice(0, 2000) : "";
    if (!letter) return refuse(400, "form");
    subject = "CalyBridge: a letter from the site";
    text = `${letter}\n\nReply to: ${email}`;
  } else if (data.kind === "register") {
    if (!name || data.consent !== true) return refuse(400, "form");
    const company = line(data.company, 120);
    subject = "CalyBridge: a new registration";
    text = [`Name: ${name}`, `Email: ${email}`, `For: ${data.side === "team" ? "their company" : "themselves"}`, company && `Company: ${company}`, "Agreed that Sandbox may write to them about CalyBridge: yes"].filter(Boolean).join("\n");
  } else return refuse(400, "form");

  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, MAIL_FROM, MAIL_TO } = process.env;
  if (!SMTP_HOST) {
    // Without mail settings, only a developer's own machine may carry on, and the page says nothing was sent
    if (process.env.NODE_ENV === "development") return Response.json({ ok: true, preview: true });
    console.error("Mail is not set up: SMTP_HOST is missing.");
    return refuse(503, "mail");
  }
  if (tooMany(request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown")) return refuse(429, "busy");
  try {
    const port = Number(SMTP_PORT) || 587;
    await nodemailer
      .createTransport({ host: SMTP_HOST, port, secure: port === 465, requireTLS: port !== 465, auth: SMTP_USER ? { user: SMTP_USER, pass: SMTP_PASS } : undefined, connectionTimeout: 8000, greetingTimeout: 8000, socketTimeout: 12000 })
      .sendMail({ from: MAIL_FROM || SMTP_USER, to: MAIL_TO || EMAIL, replyTo: email, subject, text });
    return Response.json({ ok: true });
  } catch (e) {
    console.error("Mail failed:", e instanceof Error ? e.message : "unknown error");
    return refuse(502, "mail");
  }
}
