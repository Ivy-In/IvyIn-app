import { sendEmail } from "@/lib/mail";
import { TEAM_RECIPIENTS } from "@/lib/lead";

// Emails the whole team: the addresses in lib/lead.ts plus ALERT_EMAIL, if you set one. Every address
// gets its own copy. Returns true when at least one copy went out, and never throws.
export async function notifyTeam(subject: string, text: string): Promise<boolean> {
  const to = Array.from(
    new Set([process.env.ALERT_EMAIL, ...TEAM_RECIPIENTS].filter((r): r is string => !!r).map((r) => r.toLowerCase())),
  );
  try {
    const sent = await Promise.all(to.map((address) => sendEmail({ to: address, subject, text })));
    return sent.some(Boolean);
  } catch {
    return false;
  }
}

// Optional text message to the owner's phone. It only runs when all four Twilio settings exist in
// the environment, so the site works fine without it. Returns true when Twilio accepted the message.
export async function textOwner(body: string): Promise<boolean> {
  const sid = process.env.TWILIO_ACCOUNT_SID;
  const token = process.env.TWILIO_AUTH_TOKEN;
  const from = process.env.TWILIO_FROM;
  const to = process.env.LEAD_SMS_TO;
  if (!sid || !token || !from || !to) return false;
  try {
    const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
      method: "POST",
      headers: {
        Authorization: `Basic ${Buffer.from(`${sid}:${token}`).toString("base64")}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({ From: from, To: to, Body: body.slice(0, 600) }),
    });
    return res.ok;
  } catch {
    return false;
  }
}
