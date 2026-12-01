import { requireAdmin } from "@/lib/admin";
import { LEAD_STEPS } from "@/lib/lead";
import { deleteLead, setLeadHandled } from "./actions";

export default async function LeadsPage() {
  const ctx = await requireAdmin();
  const { data: rows } = await ctx.supabase
    .from("leads")
    .select("id, answers, phone, page_url, handled, created_at")
    .order("created_at", { ascending: false })
    .limit(300);

  const label = (id: string) => LEAD_STEPS.find((s) => s.id === id)?.label ?? id;

  return (
    <>
      <h1>Quick leads</h1>
      <p className="muted">People who answered the short Get Started questions on the home page and left a phone number. Text them back. Only admins can see these.</p>
      {(rows ?? []).length === 0 && <div className="card"><p className="muted">No leads yet.</p></div>}
      {(rows ?? []).map((r) => (
        <div className="card" key={r.id}>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
            <strong><a href={`sms:${r.phone}`}>{r.phone}</a></strong>
            <span className="muted">{new Date(r.created_at).toLocaleString()}</span>
          </div>
          <p>
            {Object.entries((r.answers ?? {}) as Record<string, string>).map(([k, v]) => (
              <span key={k} className="badge" style={{ marginRight: 8 }}>{label(k)}: {v}</span>
            ))}
          </p>
          <form action={setLeadHandled}>
            <input type="hidden" name="id" value={r.id} />
            <input type="hidden" name="handled" value={r.handled ? "false" : "true"} />
            <button className="btn ghost" type="submit">{r.handled ? "Mark as open" : "Mark as handled"}</button>
            {r.handled && <span className="badge" style={{ marginLeft: 10 }}>handled</span>}
          </form>
          <form action={deleteLead} style={{ marginTop: 12 }}>
            <input type="hidden" name="id" value={r.id} />
            <label style={{ display: "inline", fontWeight: 400 }}>
              <input type="checkbox" name="confirm" required style={{ width: "auto", marginRight: 8 }} />
              Delete permanently
            </label>
            <button className="btn ghost" type="submit" style={{ marginLeft: 10 }}>Delete</button>
          </form>
        </div>
      ))}
    </>
  );
}
