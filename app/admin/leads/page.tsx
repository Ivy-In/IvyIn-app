import { requireAdmin } from "@/lib/admin";
import { LEAD_STEPS } from "@/lib/lead";
import { deleteLead, setLeadHandled, setLeadKind } from "./actions";

type Row = {
  id: string;
  answers: Record<string, string> | null;
  phone: string;
  page_url: string | null;
  handled: boolean;
  created_at: string;
  message?: string | null;
  name?: string | null;
  kind?: "genuine" | "solicitation" | null;
  kind_reason?: string | null;
};

export default async function LeadsPage() {
  const ctx = await requireAdmin();

  // Read the sort columns added by migration 0019. If it has not been run yet, read the old columns
  // and treat every lead as genuine, so this page keeps working either way.
  let rows: Row[] = [];
  const sorted = await ctx.supabase
    .from("leads")
    .select("id, answers, phone, page_url, handled, created_at, message, kind, kind_reason, name")
    .order("created_at", { ascending: false })
    .limit(300);
  if (!sorted.error) {
    rows = (sorted.data ?? []) as Row[];
  } else {
    const old = await ctx.supabase
      .from("leads")
      .select("id, answers, phone, page_url, handled, created_at")
      .order("created_at", { ascending: false })
      .limit(300);
    rows = (old.data ?? []) as Row[];
  }

  const genuine = rows.filter((r) => r.kind !== "solicitation");
  const solicitation = rows.filter((r) => r.kind === "solicitation");
  const openGenuine = genuine.filter((r) => !r.handled).length;
  const label = (id: string) => LEAD_STEPS.find((s) => s.id === id)?.label ?? id;

  const lead = (r: Row, isGenuine: boolean) => (
    <div className="card" key={r.id}>
      <p style={{ margin: "0 0 6px" }}>
        <span className="badge" style={{ marginRight: 10 }}>{isGenuine ? "GENUINE CONTACT" : "SOLICITATION"}</span>
        <span className="muted">{r.kind_reason ?? (isGenuine ? "Answered the questions and left a phone number" : "")}</span>
      </p>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
        <strong>{r.name ? `${r.name} · ` : ""}<a href={`sms:${r.phone}`}>{r.phone}</a></strong>
        <span className="muted">{new Date(r.created_at).toLocaleString()}</span>
      </div>
      <p>
        {Object.entries(r.answers ?? {}).map(([k, v]) => (
          <span key={k} className="badge" style={{ marginRight: 8 }}>{label(k)}: {v}</span>
        ))}
      </p>
      {r.message && <p style={{ whiteSpace: "pre-wrap" }}>&ldquo;{r.message}&rdquo;</p>}
      <form action={setLeadHandled} style={{ display: "inline" }}>
        <input type="hidden" name="id" value={r.id} />
        <input type="hidden" name="handled" value={r.handled ? "false" : "true"} />
        <button className="btn ghost" type="submit">{r.handled ? "Mark as open" : "Mark as handled"}</button>
        {r.handled && <span className="badge" style={{ marginLeft: 10 }}>handled</span>}
      </form>
      <form action={setLeadKind} style={{ display: "inline", marginLeft: 10 }}>
        <input type="hidden" name="id" value={r.id} />
        <input type="hidden" name="kind" value={isGenuine ? "solicitation" : "genuine"} />
        <button className="btn ghost" type="submit">{isGenuine ? "Move to solicitation" : "Move to genuine"}</button>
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
  );

  return (
    <>
      <h1>Quick leads</h1>
      <p className="muted">
        Contact form submissions, sorted automatically into real contacts and sales pitches. Wrong pile? Use the Move button on the lead.
      </p>

      <h2>Genuine contacts ({genuine.length}{openGenuine ? `, ${openGenuine} open` : ""})</h2>
      {genuine.length === 0 && <div className="card"><p className="muted">No genuine contacts yet.</p></div>}
      {genuine.map((r) => lead(r, true))}

      <h2 style={{ marginTop: 40 }}>Solicitation ({solicitation.length})</h2>
      {solicitation.length === 0 ? (
        <div className="card"><p className="muted">No solicitations. Nothing to ignore.</p></div>
      ) : (
        <details>
          <summary className="muted" style={{ cursor: "pointer", marginBottom: 12 }}>Show {solicitation.length} sales pitches and junk</summary>
          {solicitation.map((r) => lead(r, false))}
        </details>
      )}
    </>
  );
}
