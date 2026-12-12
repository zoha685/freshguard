"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Logout from "./Logout";

export default function Nav({ loggedIn }) {
  const path = usePathname();
  const item = (href, label) => {
    const active = href === "/" ? path === "/" : path.startsWith(href);
    return <Link href={href} className={active ? "active" : ""}>{label}</Link>;
  };
  return (
    <div className="main-nav">
      {item("/", "Home")}
      {item("/scan", "AI Freshness Scanner")}
      {item("/guide", "Health Risks & Safety Guide")}
      {item("/history", "Scan History")}
      {item("/help", "Help & User Manual")}
      {item("/about", "About & Architecture")}
      <span className="spacer" />
      {loggedIn ? (
        <>{item("/dashboard", "Dashboard")}{item("/profile", "Profile")}<Logout /></>
      ) : (
        <>{item("/login", "Log in")}{item("/register", "Sign up")}</>
      )}
    </div>
  );
}
