import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getStats } from "@/lib/scans";

function Bar({ label, value, max, tone = "" }) {
  return (
    <div className="bar">
      <span>{label}</span>
      <div><i className={tone} style={{ width: `${max ? (value / max) * 100 : 0}%` }} /></div>
      <b>{value}</b>
    </div>
  );
}

export default async function Dashboard() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const s = await getStats(user._id);

  if (!s.total) {
    return (
      <div className="card">
        <h1>Welcome, {user.name}</h1>
        <p>No scans yet.</p>
        <Link className="button" href="/scan">Scan your first food</Link>
      </div>
    );
  }
  const maxDay = Math.max(...s.days.map((d) => d.count));
  return (
    <>
      <h1>Welcome, {user.name}</h1>
      <div className="grid">
        <div className="card"><h2>{s.total}</h2><p>Total scans</p></div>
        <div className="card"><h2>{s.discarded}</h2><p>Items thrown away</p></div>
        <div className="card"><h2>{s.rated ? `${Math.round((s.correct / s.rated) * 100)}%` : "-"}</h2><p>Marked correct by you ({s.rated} rated)</p></div>
      </div>
      <div className="card">
        <h2>Freshness results</h2>
        {["Fresh", "Borderline", "Spoiled", "Uncertain"].map((k) => <Bar key={k} label={k} tone={k} value={s.byStatus[k] || 0} max={s.total} />)}
      </div>
      <div className="card">
        <h2>Most scanned foods</h2>
        {s.topItems.map(([item, n]) => <Bar key={item} label={item} value={n} max={s.total} />)}
      </div>
      <div className="card">
        <h2>Last 7 days</h2>
        {s.days.map((d) => <Bar key={d.day} label={d.day} value={d.count} max={maxDay} />)}
      </div>
    </>
  );
}
