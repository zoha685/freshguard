import Link from "next/link";

export default function Home() {
  return (
    <main>
      <section className="hero">
        <h1>FreshGuard AI</h1>
        <p>For families and students who are unsure if food is still safe. Take a photo, and AI tells you if it looks fresh, stale or spoiled, and what to do next.</p>
        <Link className="button light" href="/register">Start free</Link>
        <Link className="button" href="/login">Log in</Link>
      </section>
      <section className="grid">
        <div className="card"><h2>1. Upload</h2><p>Take a clear photo of one food item.</p></div>
        <div className="card"><h2>2. Check</h2><p>One AI model identifies the food, a second grades its freshness.</p></div>
        <div className="card"><h2>3. Track</h2><p>Your results are saved, so you can see what spoils most often.</p></div>
      </section>
      <p className="muted">A photo cannot detect smell or germs. When in doubt, throw it out. <Link href="/privacy">Privacy</Link></p>
    </main>
  );
}
