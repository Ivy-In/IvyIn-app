// The one-question-at-a-time lead form (the "Get Started" section on the home page).
//
// Everything a person sees is in this file. To change the questions, edit LEAD_STEPS. The form, the
// server check and the emails all read from it, so no other code needs to change. Keep the last step
// as the phone step: it is the one that submits.

export type ChoiceStep = { id: string; label: string; kind: "choice"; question: string; options: string[] };
export type PhoneStep = { id: string; label: string; kind: "phone"; question: string; placeholder: string; namePlaceholder: string; messagePlaceholder: string; submitLabel: string };
export type LeadStep = ChoiceStep | PhoneStep;

export const LEAD_STEPS: LeadStep[] = [
  {
    id: "need",
    label: "Needs help with",
    kind: "choice",
    question: "What do you need help with?",
    options: ["Essays", "Applications", "Test prep", "Full package"],
  },
  {
    id: "grade",
    label: "Grade",
    kind: "choice",
    question: "What grade is the student in?",
    options: ["9th", "10th", "11th", "12th"],
  },
  {
    id: "phone",
    label: "Phone",
    kind: "phone",
    question: "Where should we text you?",
    placeholder: "(555) 123-4567",
    namePlaceholder: "Your name",
    messagePlaceholder: "Anything else we should know? (optional)",
    submitLabel: "Send it over",
  },
];

// The optional note on the last step. It is also what the solicitation check reads (lib/lead-triage.ts).
export const MAX_MESSAGE = 600;
export const MAX_NAME = 80;

export const LEAD_COPY = {
  done: "Done. We'll text you soon.",
  invalidName: "Enter your name so we know who to text.",
  invalidPhone: "Enter a phone number with area code, like (555) 123-4567.",
  failed: "That did not go through. Check your connection and try again.",
  tooMany: "That was a lot of tries. Please wait a few minutes and try again.",
};

// A name is 2 to 80 characters once extra spaces and control characters are removed. Returns the
// cleaned name, or null when it is too short.
export function cleanName(value: string): string | null {
  const v = value.replace(/[\u0000-\u001F\u007F]/g, " ").replace(/\s+/g, " ").trim().slice(0, MAX_NAME);
  return v.length >= 2 ? v : null;
}

// A phone number is digits with the usual punctuation, 7 to 15 digits long. Returns the cleaned
// number, or null when it does not look like a phone number.
export function cleanPhone(value: string): string | null {
  const v = value.trim();
  if (!/^[+\d(][\d\s().\-]*$/.test(v)) return null;
  const digits = v.replace(/\D/g, "");
  if (digits.length < 7 || digits.length > 15) return null;
  return v.slice(0, 30);
}

// Who hears about every new lead and student form. Add or remove addresses here.
export const TEAM_RECIPIENTS = ["tommyli8321@gmail.com", "curtislee2026@gmail.com"];
