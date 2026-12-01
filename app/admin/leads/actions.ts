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

// Moves a lead to the other pile when the automatic sort got it wrong.
export async function setLeadKind(formData: FormData) {
  const ctx = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const kind = formData.get("kind") === "solicitation" ? "solicitation" : "genuine";
  if (!id) return;
  await ctx.supabase
    .from("leads")
    .update({ kind, kind_reason: kind === "genuine" ? "Moved to genuine by an admin" : "Moved to solicitation by an admin" })
    .eq("id", id);
  revalidatePath("/admin/leads");
}
