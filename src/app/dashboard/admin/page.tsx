import { requireRole } from "@/lib/session";

export default async function AdminDashboard() {
  const user = await requireRole(["admin"]);
  return (
    <div className="mx-auto max-w-6xl p-4">
      <h1 className="text-2xl font-semibold">Welcome, {user.name}</h1>
      <p className="text-muted-foreground">Admin dashboard</p>
    </div>
  );
}