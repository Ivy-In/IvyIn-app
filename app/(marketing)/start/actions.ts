"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { sendEmail } from "@/lib/mail";
import { notifyTeam } from "@/lib/team-mail";
import { cleanPhone } from "@/lib/lead";
import { INTAKE_LONG, INTAKE_YEARS, countWords, type IntakeLongKey } from "@/lib/intake";

export type IntakeState = { error?: string; values?: Record<string, string> };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function submitIntake(_prev: IntakeState, formData: FormData): Promise<IntakeState> {
  // Honeypot: a hidden field real visitors never fill in. Bots that do get a fake success.
  if (String(formData.get("website") ?? "") !== "") redirect("/start/thanks");

  const get = (k: string, max: number) => String(formData.get(k) ?? "").trim().slice(0, max);
  const values: Record<string, string> = {
    first_name: get("first_name", 80),
    last_name: get("last_name", 80),
    phone: get("phone", 30),
    email: get("email", 200),
    high_school: get("high_school", 150),
    grad_year: get("grad_year", 4),
    hometown: get("hometown", 120),
    interests: get("interests", 400),
    gpa: get("gpa", 60),
    test_scores: get("test_scores", 200),
    extracurriculars: get("extracurriculars", 1500),
    why_top_25: get("why_top_25", 4000),
    moments: get("moments", 4000),
  };
  const fail = (error: string): IntakeState => ({ error, values });

  // GPA and test scores are "if known", so they are the only two that may be empty.
  for (const [k, v] of Object.entries(values)) {
    if (!v && k !== "gpa" && k !== "test_scores") return fail("Please answer every question, except GPA and test scores if you do not have them yet.");
  }
  if (!EMAIL.test(values.email)) return fail("Enter a valid email address, such as name@example.com.");
  const phone = cleanPhone(values.phone);
  if (!phone) return fail("Enter a valid phone number, with area code.");
  const year = Number(values.grad_year);
  if (!INTAKE_YEARS.includes(year)) return fail(`Choose a graduation year from ${INTAKE_YEARS[0]} to ${INTAKE_YEARS[INTAKE_YEARS.length - 1]}.`);

  for (const key of Object.keys(INTAKE_LONG) as IntakeLongKey[]) {
    const q = INTAKE_LONG[key];
    const words = countWords(values[key]);
    if (words > q.max) return fail(`An answer is ${words - q.max} words over its ${q.max}-word limit. Shorten it and submit again.`);
    if (values[key].length > q.maxChars) return fail("One of your answers is too long. Shorten it and submit again.");
  }

  // Save it, and tell the team. The student sees success if either one worked, so a form is never
  // lost just because the database or the mail service is having a bad moment.
  let saved = false;
  try {
    const supabase = await createClient();
    const { error } = await supabase.from("student_intakes").insert({
      first_name: values.first_name,
      last_name: values.last_name,
      phone,
      email: values.email,
      high_school: values.high_school,
      grad_year: year,
      hometown: values.hometown,
      interests: values.interests,
      gpa: values.gpa,
      test_scores: values.test_scores,
      extracurriculars: values.extracurriculars,
      why_top_25: values.why_top_25,
      moments: values.moments,
    });
    saved = !error;
  } catch {
    saved = false;
  }

  const name = `${values.first_name} ${values.last_name}`;
  const summary = [
    `Name: ${name}`,
    `Phone: ${phone}`,
    `Email: ${values.email}`,
    `High school: ${values.high_school}`,
    `Graduation year: ${year}`,
    `Hometown: ${values.hometown}`,
    `Interests: ${values.interests}`,
    `GPA: ${values.gpa || "not given"}`,
    `Test scores: ${values.test_scores || "not given"}`,
    "",
    `Extracurriculars:\n${values.extracurriculars}`,
    "",
    `Why a Top 25 university:\n${values.why_top_25}`,
    "",
    `Moments showing the qualities:\n${values.moments}`,
  ].join("\n");
  const emailed = await notifyTeam(`New IvyIn student form: ${name}`, `${summary}\n\nIt also shows in the admin Student forms page.`);

  if (!saved && !emailed) return fail("We could not save your form. Your answers are still here. Try again in a moment.");

  // Confirm receipt to the family. A mail failure never blocks the thank-you page.
  await sendEmail({
    to: values.email,
    subject: "We received your IvyIn student form",
    text: `Hi ${values.first_name},\n\nThank you for filling out the IvyIn student form. We received it and will be in touch soon.`,
    signoff: "The IvyIn Team",
  });

  redirect("/start/thanks");
}
