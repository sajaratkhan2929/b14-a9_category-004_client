import { ProfileForm } from "@/components/dashboard/profile-form";
import { requireRole } from "@/lib/session";

export default async function CustomerProfilePage() {
  await requireRole(["customer"]);
  return (
    <div className="max-w-xl">
      <h1 className="text-2xl font-semibold">Profile settings</h1>
      <p className="mt-1 mb-6 text-muted-foreground">Update your name and photo.</p>
      <ProfileForm role="customer" />
    </div>
  );
}