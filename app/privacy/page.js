import Link from "next/link";

export default function Privacy() {
  return (
    <main className="narrow">
      <div className="card">
        <h1>Privacy</h1>
        <p>We store your name, email, an encrypted (hashed) password, your scan results and a small thumbnail of each scanned photo.</p>
        <p>Photos are sent to our AI service on Hugging Face for analysis. Only you can see your history, and you can delete any scan.</p>
        <Link href="/">Back</Link>
      </div>
    </main>
  );
}
