import { ProfileForm } from "@/components/dashboard/profile-form";
import { requireRole } from "@/lib/session";

export default async function VendorProfilePage() {
  await requireRole(["vendor"]);
  return (
    <div className="max-w-xl">
      <h1 className="text-2xl font-semibold">Profile settings</h1>
      <p className="mt-1 mb-6 text-muted-foreground">Update how couples see you.</p>
      <ProfileForm role="vendor" />
    </div>
  );
}