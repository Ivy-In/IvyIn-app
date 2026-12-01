"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin";

export async function setIntakeHandled(formData: FormData) {
  const ctx = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const handled = formData.get("handled") === "true";
  await ctx.supabase.from("student_intakes").update({ handled }).eq("id", id);
  revalidatePath("/admin/intakes");
}

// Permanently removes a student form. The admin must tick the confirm box first.
export async function deleteIntake(formData: FormData) {
  const ctx = await requireAdmin();
  if (formData.get("confirm") !== "on") return;
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  await ctx.supabase.from("student_intakes").delete().eq("id", id);
  revalidatePath("/admin/intakes");
}
