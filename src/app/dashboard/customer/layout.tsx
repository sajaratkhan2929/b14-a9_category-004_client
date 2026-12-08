import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { requireRole } from "@/lib/session";

export default async function CustomerLayout({ children }: { children: React.ReactNode }) {
  const user = await requireRole(["customer"]);
  return (
    <DashboardShell role="customer" userName={user.name}>
      {children}
    </DashboardShell>
  );
}