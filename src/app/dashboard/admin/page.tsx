import { AdminStats } from "@/components/dashboard/admin-stats";
import { requireRole } from "@/lib/session";

export default async function AdminDashboard() {
  const user = await requireRole(["admin"]);
  return (
    <div>
      <h1 className="text-2xl font-semibold">Welcome, {user.name}</h1>
      <p className="text-muted-foreground">Platform overview</p>
      <AdminStats />
    </div>
  );
}