"use client";

export default function ErrorPage({ reset }) {
  return (
    <div className="card">
      <p className="error">Something went wrong.</p>
      <button onClick={() => reset()}>Try again</button>
    </div>
  );
}
