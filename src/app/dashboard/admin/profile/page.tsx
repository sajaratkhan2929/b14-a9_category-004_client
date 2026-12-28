import { ProfileForm } from "@/components/dashboard/profile-form";
import { requireRole } from "@/lib/session";

export default async function AdminProfilePage() {
  await requireRole(["admin"]);
  return (
    <div className="max-w-3xl">
      <h1 className="text-3xl font-semibold">Profile settings</h1>
      <p className="mt-1 mb-6 text-muted-foreground">
        Keep your admin contact details and profile photo up to date.
      </p>
      <ProfileForm role="admin" />
    </div>
  );
}