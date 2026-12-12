"use client";
import { api } from "./api";

export default function Logout() {
  async function logout() {
    await api("/api/auth/logout", "POST");
    window.location.href = "/";
  }
  return <button className="link" onClick={logout}>Log out</button>;
}
