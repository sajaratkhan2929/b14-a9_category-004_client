import { ProfileForm } from "@/components/dashboard/profile-form";
import { requireRole } from "@/lib/session";

export default async function CustomerProfilePage() {
  await requireRole(["customer"]);
  return (
    <div className="max-w-3xl">
      <h1 className="text-3xl font-semibold">Profile settings</h1>
      <p className="mt-1 mb-6 text-muted-foreground">
        Keep your contact details and profile photo up to date.
      </p>
      <ProfileForm role="customer" />
    </div>
  );
}