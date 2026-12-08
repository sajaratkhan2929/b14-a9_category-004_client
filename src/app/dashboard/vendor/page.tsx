import { VendorOverview } from "@/components/dashboard/vendor-overview";
import { requireRole } from "@/lib/session";

export default async function VendorDashboard() {
  const user = await requireRole(["vendor"]);
  return <VendorOverview name={user.name} premium={user.subscriptionPlan === "premium"} />;
}