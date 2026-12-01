"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin";

export async function setLeadHandled(formData: FormData) {
  const ctx = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const handled = formData.get("handled") === "true";
  await ctx.supabase.from("leads").update({ handled }).eq("id", id);
  revalidatePath("/admin/leads");
}

// Permanently removes a lead. The admin must tick the confirm box first.
export async function deleteLead(formData: FormData) {
  const ctx = await requireAdmin();
  if (formData.get("confirm") !== "on") return;
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  await ctx.supabase.from("leads").delete().eq("id", id);
  revalidatePath("/admin/leads");
}
