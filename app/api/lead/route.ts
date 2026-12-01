import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { LEAD_STEPS, LEAD_COPY, cleanPhone } from "@/lib/lead";
import { notifyTeam, textOwner } from "@/lib/team-mail";

// Receives the one-question lead form. It checks the answers against the steps in lib/lead.ts, saves
// the lead for the admin Quick leads page, then emails the team (and texts the owner, if Twilio is set).

// Rate limit: five tries per visitor every ten minutes. This lives in server memory, so it slows
// bots down but is not a hard guarantee on a serverless host. The hidden field below catches the rest.
const WINDOW_MS = 10 * 60 * 1000;
const MAX_TRIES = 5;
const tries = new Map<string, number[]>();

function limited(ip: string): boolean {
  const now = Date.now();
  const recent = (tries.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_TRIES) {
    tries.set(ip, recent);
    return true;
  }
  recent.push(now);
  tries.set(ip, recent);
  if (tries.size > 5000) {
    for (const [key, list] of tries) if (list.every((t) => now - t >= WINDOW_MS)) tries.delete(key);
  }
  return false;
}

const bad = (message: string, status = 400) => NextResponse.json({ ok: false, message }, { status });

export async function POST(req: Request) {
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || req.headers.get("x-real-ip") || "unknown";
  if (limited(ip)) return bad(LEAD_COPY.tooMany, 429);

  if (Number(req.headers.get("content-length") ?? 0) > 4000) return bad(LEAD_COPY.failed, 413);
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return bad(LEAD_COPY.failed);
  }

  // Honeypot: a hidden field real visitors never fill in. Bots that do get a fake success.
  if (typeof body.website === "string" && body.website.trim() !== "") return NextResponse.json({ ok: true });

  const phone = typeof body.phone === "string" ? cleanPhone(body.phone) : null;
  if (!phone) return bad(LEAD_COPY.invalidPhone);

  // Every question must be answered with one of its listed options.
  const given = body.answers && typeof body.answers === "object" ? (body.answers as Record<string, unknown>) : {};
  const answers: Record<string, string> = {};
  for (const step of LEAD_STEPS) {
    if (step.kind !== "choice") continue;
    const value = given[step.id];
    if (typeof value !== "string" || !step.options.includes(value)) return bad(LEAD_COPY.failed);
    answers[step.id] = value;
  }

  const rawUrl = typeof body.pageUrl === "string" ? body.pageUrl.slice(0, 300) : "";
  const pageUrl = /^https?:\/\//i.test(rawUrl) ? rawUrl : null;

  // Save it, and tell the team. The visitor sees success if either one worked, so a lead is never lost
  // just because the database or the mail service is having a bad moment.
  let saved = false;
  try {
    const supabase = await createClient();
    const { error } = await supabase.from("leads").insert({ answers, phone, page_url: pageUrl });
    saved = !error;
  } catch {
    saved = false;
  }

  const lines = LEAD_STEPS.filter((s) => s.kind === "choice").map((s) => `${s.label}: ${answers[s.id]}`);
  const summary = [...lines, `Phone: ${phone}`].join("\n");
  const [emailed, texted] = await Promise.all([
    notifyTeam("New IvyIn lead (quick form)", `${summary}\n\n${pageUrl ? `From: ${pageUrl}\n\n` : ""}Text them back. Leads also show in the admin Quick leads page.`),
    textOwner(`New IvyIn lead. ${lines.join(", ")}. Phone: ${phone}`),
  ]);

  if (!saved && !emailed && !texted) return bad(LEAD_COPY.failed, 500);
  return NextResponse.json({ ok: true });
}
