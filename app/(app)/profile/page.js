import { redirect } from "next/navigation";
import ProfileForm from "@/components/ProfileForm";
import { getCurrentUser } from "@/lib/auth";

export default async function Profile() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return (
    <>
      <h1>Profile</h1>
      <p className="muted">{user.email}</p>
      <ProfileForm name={user.name} language={user.language} />
    </>
  );
}
