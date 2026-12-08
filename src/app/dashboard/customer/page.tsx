import { CustomerOverview } from "@/components/dashboard/customer-overview";
import { requireRole } from "@/lib/session";

export default async function CustomerDashboard() {
  const user = await requireRole(["customer"]);
  return <CustomerOverview name={user.name} />;
}