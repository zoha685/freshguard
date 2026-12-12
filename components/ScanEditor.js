"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "./api";

export default function ScanEditor({ scan }) {
  const router = useRouter();
  const [form, setForm] = useState(scan);
  const [message, setMessage] = useState({ text: "", type: "" });
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  async function run(method, body, done) {
    try {
      await api(`/api/scans/${scan.id}`, method, body);
      done();
    } catch (err) {
      setMessage({ text: err.message, type: "error" });
    }
  }

  const save = () =>
    run("PATCH", { item: form.item, note: form.note, action: form.action, feedback: form.feedback }, () => {
      setMessage({ text: "Saved", type: "success" });
      router.refresh();
    });

  const remove = () => {
    if (confirm("Delete this scan?")) run("DELETE", null, () => router.push("/history"));
  };

  return (
    <div className="card">
      <h2>Your record</h2>
      <label>Food name<input value={form.item} maxLength={40} onChange={set("item")} /></label>
      <label>Was the AI correct?
        <select value={form.feedback} onChange={set("feedback")}>
          <option value="">Not rated</option><option value="correct">Correct</option><option value="incorrect">Incorrect</option>
        </select>
      </label>
      <label>What did you do?
        <select value={form.action} onChange={set("action")}>
          <option value="">Not decided</option><option value="eaten">Ate it</option><option value="cooked">Cooked it</option><option value="discarded">Threw it away</option>
        </select>
      </label>
      <label>Note<textarea value={form.note} maxLength={300} onChange={set("note")} /></label>
      {message.text && <p className={message.type}>{message.text}</p>}
      <div className="row">
        <button onClick={save}>Save changes</button>
        <button className="danger" onClick={remove}>Delete</button>
      </div>
    </div>
  );
}
