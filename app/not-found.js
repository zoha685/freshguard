import Link from "next/link";

export default function NotFound() {
  return (
    <main className="narrow">
      <div className="card"><h1>Not found</h1><Link href="/">Go home</Link></div>
    </main>
  );
}
