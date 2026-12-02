import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { LEAD_STEPS, LEAD_COPY, MAX_MESSAGE, cleanName, cleanPhone } from "@/lib/lead";
import { triageLead, KIND_LABEL } from "@/lib/lead-triage";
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

  const name = typeof body.name === "string" ? cleanName(body.name) : null;
  if (!name) return bad(LEAD_COPY.invalidName);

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

  // The optional note. Control characters are stripped and it is cut to the allowed length.
  const message =
    typeof body.message === "string" ? body.message.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").trim().slice(0, MAX_MESSAGE) : "";

  // Sort it: genuine contact or solicitation. See lib/lead-triage.ts for how.
  const triage = triageLead({ message, phone, name });

  const rawUrl = typeof body.pageUrl === "string" ? body.pageUrl.slice(0, 300) : "";
  const pageUrl = /^https?:\/\//i.test(rawUrl) ? rawUrl : null;

  // Save it, and tell the team. The visitor sees success if either one worked, so a lead is never lost
  // just because the database or the mail service is having a bad moment.
  let saved = false;
  try {
    const supabase = await createClient();
    const full = await supabase
      .from("leads")
      .insert({ answers, name, phone, page_url: pageUrl, message: message || null, kind: triage.kind, kind_reason: triage.reason });
    saved = !full.error;
    // If the 0019 migration has not been run yet, save the lead the old way so nothing is lost.
    if (full.error) {
      const plain = await supabase.from("leads").insert({ answers, phone, page_url: pageUrl });
      saved = !plain.error;
    }
  } catch {
    saved = false;
  }

  const genuine = triage.kind === "genuine";
  const lines = LEAD_STEPS.filter((s) => s.kind === "choice").map((s) => `${s.label}: ${answers[s.id]}`);
  const summary = [`Name: ${name}`, ...lines, `Phone: ${phone}`, message ? `Message: ${message}` : ""].filter(Boolean).join("\n");
  const headline = genuine
    ? `${KIND_LABEL.genuine}: a real student or family. Text them back.`
    : `${KIND_LABEL.solicitation}: ${triage.reason}. No reply needed unless it looks wrong.`;
  const subject = genuine
    ? `GENUINE CONTACT: ${name}, ${answers.need}, ${answers.grade} grade, ${phone}`
    : `SOLICITATION: ${triage.reason.replace(/^Looks like a sales pitch: /, "")}`.slice(0, 120);
  const footer = genuine
    ? "Leads also show in the admin Quick leads page."
    : "Saved under Solicitation in the admin Quick leads page. If this is actually a real person, open it there and tap Move to genuine.";

  // Texts go out for genuine contacts only, so the owner's phone stays quiet for junk.
  const [emailed, texted] = await Promise.all([
    notifyTeam(subject, `${headline}\n\n${summary}\n\n${pageUrl ? `From: ${pageUrl}\n\n` : ""}${footer}`),
    genuine ? textOwner(`New IvyIn lead from ${name}. ${lines.join(", ")}. Phone: ${phone}${message ? `. "${message.slice(0, 160)}"` : ""}`) : Promise.resolve(false),
  ]);

  if (!saved && !emailed && !texted) return bad(LEAD_COPY.failed, 500);
  return NextResponse.json({ ok: true });
}
