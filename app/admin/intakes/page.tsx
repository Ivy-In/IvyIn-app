import { requireAdmin } from "@/lib/admin";
import { deleteIntake, setIntakeHandled } from "./actions";

const FIELDS: [string, string][] = [
  ["interests", "Field(s) of interest"],
  ["gpa", "GPA"],
  ["test_scores", "Test scores"],
  ["extracurriculars", "Extracurriculars"],
  ["why_top_25", "Why a Top 25 university"],
  ["moments", "Moments showing the qualities"],
];

export default async function IntakesPage() {
  const ctx = await requireAdmin();
  const { data: rows } = await ctx.supabase
    .from("student_intakes")
    .select("id, first_name, last_name, phone, email, high_school, grad_year, hometown, interests, gpa, test_scores, extracurriculars, why_top_25, moments, handled, created_at")
    .order("created_at", { ascending: false })
    .limit(300);

  return (
    <>
      <h1>Student forms</h1>
      <p className="muted">Forms filled out by prospective students and families at /start. Only admins can see these.</p>
      {(rows ?? []).length === 0 && <div className="card"><p className="muted">No student forms yet.</p></div>}
      {(rows ?? []).map((r) => {
        const data = r as unknown as Record<string, string>;
        return (
          <div className="card" key={r.id}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
              <strong>{r.first_name} {r.last_name}</strong>
              <span className="muted">{new Date(r.created_at).toLocaleString()}</span>
            </div>
            <p className="muted">
              <a href={`mailto:${r.email}`}>{r.email}</a> · <a href={`tel:${r.phone}`}>{r.phone}</a>
            </p>
            <p className="muted">{r.high_school}, class of {r.grad_year} · {r.hometown}</p>
            {FIELDS.map(([key, label]) => (
              <div key={key} style={{ marginTop: 10 }}>
                <strong>{label}</strong>
                <p style={{ whiteSpace: "pre-wrap", margin: "2px 0 0" }}>{data[key] || "Not given"}</p>
              </div>
            ))}
            <form action={setIntakeHandled} style={{ marginTop: 16 }}>
              <input type="hidden" name="id" value={r.id} />
              <input type="hidden" name="handled" value={r.handled ? "false" : "true"} />
              <button className="btn ghost" type="submit">{r.handled ? "Mark as open" : "Mark as handled"}</button>
              {r.handled && <span className="badge" style={{ marginLeft: 10 }}>handled</span>}
            </form>
            <form action={deleteIntake} style={{ marginTop: 12 }}>
              <input type="hidden" name="id" value={r.id} />
              <label style={{ display: "inline", fontWeight: 400 }}>
                <input type="checkbox" name="confirm" required style={{ width: "auto", marginRight: 8 }} />
                Delete permanently
              </label>
              <button className="btn ghost" type="submit" style={{ marginLeft: 10 }}>Delete</button>
            </form>
          </div>
        );
      })}
    </>
  );
}
