import Link from "next/link";
import { redirect } from "next/navigation";
import Logout from "@/components/Logout";
import { getCurrentUser } from "@/lib/auth";

// Every page inside this folder needs login.
export default async function AppLayout({ children }) {
  if (!(await getCurrentUser())) redirect("/login");
  return (
    <>
      <nav>
        <strong>FreshGuard AI</strong>
        <Link href="/dashboard">Dashboard</Link>
        <Link href="/scan">Scan</Link>
        <Link href="/history">History</Link>
        <Link href="/profile">Profile</Link>
        <Logout />
      </nav>
      <main>{children}</main>
    </>
  );
}
