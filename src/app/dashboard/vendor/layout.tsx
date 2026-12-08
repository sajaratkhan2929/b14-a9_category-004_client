import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { requireRole } from "@/lib/session";

export default async function VendorLayout({ children }: { children: React.ReactNode }) {
  const user = await requireRole(["vendor"]);
  return (
    <DashboardShell
      role="vendor"
      userName={user.name}
      plan={user.subscriptionPlan === "premium" ? "premium" : "free"}
    >
      {children}
    </DashboardShell>
  );
}