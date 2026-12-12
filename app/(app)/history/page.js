import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { listScans } from "@/lib/scans";

export default async function History({ searchParams }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const params = await searchParams;
  const { scans, page, pages } = await listScans(user._id, params);
  const link = (p) => `/history?${new URLSearchParams({ q: params.q || "", status: params.status || "", page: p })}`;

  return (
    <>
      <h1>History</h1>
      <form className="card row">
        <input name="q" placeholder="Search food name" defaultValue={params.q || ""} />
        <select name="status" defaultValue={params.status || ""}>
          <option value="">All results</option><option>Fresh</option><option>Borderline</option><option>Spoiled</option><option>Uncertain</option>
        </select>
        <button>Filter</button>
      </form>
      {!scans.length && <p className="muted">No scans found.</p>}
      {scans.map((s) => (
        <Link key={String(s._id)} href={`/history/${s._id}`} className="card item">
          <img src={s.thumbnail} alt="" />
          <span><b>{s.item}</b><br />{s.createdAt.toISOString().slice(0, 10)}</span>
          <span className={`tag ${s.status}`}>{s.status}</span>
        </Link>
      ))}
      <div className="row">
        {page > 1 && <Link href={link(page - 1)}>Previous</Link>}
        <span>Page {page} of {pages}</span>
        {page < pages && <Link href={link(page + 1)}>Next</Link>}
      </div>
    </>
  );
}
