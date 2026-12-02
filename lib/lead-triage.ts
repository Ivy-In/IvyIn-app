// Sorts a new lead into two piles: a genuine contact (a student or family who wants help) or a
// solicitation (someone selling something to us, or junk). It scans the optional message plus the
// phone number and adds up points. Pitch words push toward "solicitation"; student and college words
// push back toward "genuine". When it is close, the lead stays genuine, so a real family is never
// buried. Admins can move any lead to the other pile from the Quick leads page.
//
// To tune it, edit the lists below. Each entry is a word or phrase and what it is worth.

export type LeadKind = "genuine" | "solicitation";
export type Triage = { kind: LeadKind; score: number; reason: string };

// A score at or above this is a solicitation. Lower it to catch more, raise it to be more careful.
export const SOLICITATION_AT = 3;

// Things sellers say. [pattern, points, plain-English label shown in the headline]
const PITCH: [RegExp, number, string][] = [
  [/\bseo\b|search engine|google rank|first page of google|backlink|domain authority/i, 4, "SEO pitch"],
  [/guest post|sponsored post|link ?building/i, 4, "link or guest-post pitch"],
  [/web ?(site)? (design|development|redesign)|app development|software development|ui\/ux|web developer/i, 3, "web or app development pitch"],
  [/lead generation|generate (more )?leads|grow your (business|brand|traffic|audience)|increase (your )?(traffic|sales|revenue|conversions)|boost your/i, 4, "marketing pitch"],
  [/marketing (agency|services|team|solution)|digital marketing|social media (management|marketing|growth)|ads? campaign|ppc\b/i, 3, "marketing services pitch"],
  [/\b(we|our (company|agency|team|firm)) (offer|provide|specialize|help|can help|are (a|an|the))\b|\bi represent\b|\bon behalf of\b|\bi (work|am working) (for|with|at) [A-Z]/i, 3, "sells a service"],
  [/free (quote|audit|trial|consultation|demo|proposal|estimate)|book a (call|demo)|schedule a (call|demo)|quick (call|chat) (this|next) week|15[- ]minute call/i, 3, "asks for a sales call"],
  [/partnership opportunit|business (proposal|opportunity)|collaboration opportunit|sponsorship|advertis(e|ing) (with|on)|affiliate/i, 3, "partnership or ad pitch"],
  [/outsourc|virtual assistant|white[- ]label|offshore|cold email|email list|data (list|scraping)/i, 3, "outsourcing or list pitch"],
  [/crypto|bitcoin|forex|trading signal|investment opportunit|business loan|merchant (cash|services)|payroll|insurance quote/i, 4, "finance or crypto pitch"],
  [/\bai (tool|agent|chatbot|automation|solution)|chatbot for your|automate your/i, 3, "AI tool pitch"],
  [/(?:^|\W)(dear (sir|madam|owner|team|webmaster)|to whom it may concern|hello (sir|madam|team)|greetings of the day)/i, 2, "mass-mail greeting"],
  [/unsubscribe|reply (stop|no)|this is not spam|click (here|the link)|limited[- ]time offer/i, 3, "bulk-mail wording"],
  [/\bcongratulations\b.*\b(won|selected)\b|\bclaim your\b|\bwinner\b/i, 4, "prize or scam wording"],
];

// Things families and students say. Each one found takes points off the solicitation score.
const GENUINE: RegExp[] = [
  /\b(my|our) (son|daughter|child|kid|student|teen|freshman|sophomore|junior|senior|twins?)\b/i,
  /\bi(?:'m| am) (a |an |in |going into |entering )?(the )?(9th|10th|11th|12th|freshman|sophomore|junior|senior|high ?school)/i,
  /\b(college|university|admission|admissions|application|applications|common ?app|supplement|early (decision|action)|regular decision|waitlist|ivy)\b/i,
  /\b(essay|essays|personal statement|sat|act|psat|ap |gpa|transcript|recommendation|extracurricular|major)\b/i,
  /\b(tutor|tutoring|counselor|consult(ing|ant)|coach(ing)?|prep|mentor)\b/i,
  /\b(deadline|due (date|in)|this fall|next fall|class of 20\d\d)\b/i,
  /\b(grade|school|student|students)\b/i,
];

// Phone numbers that are clearly typed in to get past the form.
function fakePhone(phone: string): boolean {
  const d = phone.replace(/\D/g, "").replace(/^1(?=\d{10}$)/, "");
  if (d.length < 7) return false;
  if (/^(\d)\1+$/.test(d)) return true; // 5555555555
  if (/^(0123456789|1234567890|123456789|1234567|9876543210)/.test(d)) return true;
  return false;
}

export function triageLead(input: { message?: string | null; phone: string; name?: string | null }): Triage {
  const message = (input.message ?? "").trim();
  let score = 0;
  const why: string[] = [];

  if (fakePhone(input.phone)) {
    score += 3;
    why.push("fake-looking phone number");
  }

  // A link or email address typed into the name box is a bot or a pitch, never a person's name.
  if (/https?:\/\/|www\.|@|\.(com|net|org|io|co|ai|biz|xyz)\b/i.test(input.name ?? "")) {
    score += 3;
    why.push("a link in the name box");
  }

  if (message) {
    // Links and email addresses are the strongest sign of a pitch: real families rarely paste them.
    const links = message.match(/https?:\/\/|www\.|\b[a-z0-9-]+\.(com|net|org|io|co|ai|agency|biz|xyz|info)\b/gi) ?? [];
    if (links.length) {
      score += links.length > 1 ? 4 : 3;
      why.push(links.length > 1 ? "several links" : "a link");
    }
    if (/[\w.+-]+@[\w-]+\.[\w.]+/.test(message)) {
      score += 1;
      why.push("an email address");
    }

    // Pitch phrases. Count each kind once, but cap the total so one long pitch does not overflow.
    let pitch = 0;
    for (const [pattern, points, label] of PITCH) {
      if (pattern.test(message)) {
        pitch += points;
        why.push(label);
      }
    }
    score += Math.min(pitch, 10);

    const letters = message.replace(/[^A-Za-z]/g, "");
    if (letters.length > 25 && letters.replace(/[^A-Z]/g, "").length / letters.length > 0.6) {
      score += 2;
      why.push("ALL CAPS");
    }
    if ((message.match(/!/g) ?? []).length >= 4) {
      score += 1;
      why.push("lots of exclamation marks");
    }

    // Student and family words. Up to four count, two points each.
    const hits = GENUINE.filter((p) => p.test(message)).length;
    if (hits) score -= Math.min(hits, 4) * 2;
  }

  // A form that came in with no message and a normal phone number is a normal lead.
  const kind: LeadKind = score >= SOLICITATION_AT ? "solicitation" : "genuine";
  const reason =
    kind === "solicitation"
      ? `Looks like a sales pitch: ${why.slice(0, 3).join(", ") || "pitch wording"}`
      : message
        ? "Reads like a student or family reaching out"
        : "Answered the questions and left a phone number";

  return { kind, score, reason };
}

// One line used at the front of email subjects and as the admin headline.
export const KIND_LABEL: Record<LeadKind, string> = {
  genuine: "GENUINE CONTACT",
  solicitation: "SOLICITATION",
};
