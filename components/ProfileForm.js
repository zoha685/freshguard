"use client";
import { useState } from "react";
import { api } from "./api";

export default function ProfileForm({ name, language }) {
  const [message, setMessage] = useState({ text: "", type: "" });

  async function submit(e) {
    e.preventDefault();
    try {
      await api("/api/profile", "PATCH", Object.fromEntries(new FormData(e.target)));
      setMessage({ text: "Saved", type: "success" });
    } catch (err) {
      setMessage({ text: err.message, type: "error" });
    }
  }

  return (
    <form className="card" onSubmit={submit}>
      <label>Name<input name="name" defaultValue={name} required /></label>
      <label>Advice language
        <select name="language" defaultValue={language}><option value="en">English</option><option value="ur">اردو</option></select>
      </label>
      {message.text && <p className={message.type}>{message.text}</p>}
      <button>Save profile</button>
    </form>
  );
}
