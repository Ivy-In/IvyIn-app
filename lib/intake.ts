// The student intake form at /start. Shared by the form (browser) and its server action, so both
// count words and check limits the same way. Edit the wording here.

export const INTAKE_YEARS = [2028, 2029, 2030];

export const QUALITIES = ["Leadership", "Integrity", "Resilience", "Responsibility", "Coach-ability"];

export const INTAKE_LONG = {
  why_top_25: {
    max: 150,
    maxChars: 1500,
    label: "Why do you want to attend a Top 25 university?",
    hint: "",
  },
  moments: {
    max: 200,
    maxChars: 2000,
    label: "Describe one or two moments where you displayed any two of these qualities",
    hint: "",
  },
} as const;

export type IntakeLongKey = keyof typeof INTAKE_LONG;

export function countWords(text: string): number {
  const t = text.trim();
  return t ? t.split(/\s+/).length : 0;
}
