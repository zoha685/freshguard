import Scanner from "@/components/Scanner";
import { getCurrentUser } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function ScanPage() {
  if (!(await getCurrentUser())) redirect("/login");
  return (
    <>
      <h1>Scan food</h1>
      <p className="muted">Use one item, good light and a plain background. 20 scans per day.</p>
      <Scanner />
    </>
  );
}
