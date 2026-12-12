import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";

// Every page inside this folder needs login.
export default async function AppLayout({ children }) {
  if (!(await getCurrentUser())) redirect("/login");
  return <main>{children}</main>;
}
