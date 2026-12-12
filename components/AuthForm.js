"use client";
import Link from "next/link";
import { useState } from "react";
import { api } from "./api";

export default function AuthForm({ mode }) {
  const register = mode === "register";
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api(`/api/auth/${mode}`, "POST", Object.fromEntries(new FormData(e.target)));
      window.location.href = "/dashboard";
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <main className="narrow">
      <form className="card" onSubmit={submit}>
        <h1>{register ? "Create account" : "Log in"}</h1>
        {register && <label>Name<input name="name" required /></label>}
        <label>Email<input name="email" type="email" required /></label>
        <label>Password<input name="password" type="password" minLength={register ? 8 : 1} required /></label>
        {error && <p className="error">{error}</p>}
        <button disabled={busy}>{busy ? "Please wait..." : register ? "Sign up" : "Log in"}</button>
        <p>
          {register ? <Link href="/login">I already have an account</Link> : <Link href="/register">Create a new account</Link>}
        </p>
      </form>
    </main>
  );
}
