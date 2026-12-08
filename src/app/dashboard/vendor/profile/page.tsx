import { ProfileForm } from "@/components/dashboard/profile-form";
import { requireRole } from "@/lib/session";

export default async function VendorProfilePage() {
  await requireRole(["vendor"]);
  return (
    <div className="max-w-3xl">
      <h1 className="text-3xl font-semibold">Profile settings</h1>
      <p className="mt-1 mb-6 text-muted-foreground">
        Keep your business details and photo up to date for couples.
      </p>
      <ProfileForm role="vendor" />
    </div>
  );
}