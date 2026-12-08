import { AdminUsers } from "@/components/dashboard/admin-users";
import { requireRole } from "@/lib/session";

export default async function AdminUsersPage() {
  await requireRole(["admin"]);
  return (
    <div className="mx-auto max-w-6xl p-4">
      <AdminUsers />
    </div>
  );
}