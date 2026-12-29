import { VendorOverview } from "@/components/dashboard/vendor-overview";
import { VendorBusinessSetup } from "@/components/auth/vendor-business-setup";
import { requireRole } from "@/lib/session";

export default async function VendorDashboard() {
  const user = await requireRole(["vendor"]);

  if (!user.businessName?.trim()) {
    return <VendorBusinessSetup />;
  }

  return <VendorOverview name={user.name} premium={user.subscriptionPlan === "premium"} />;
}
