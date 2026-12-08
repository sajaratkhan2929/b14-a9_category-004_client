import { MyServices } from "@/components/dashboard/my-services";
import { requireRole } from "@/lib/session";

export default async function VendorServicesPage() {
  await requireRole(["vendor"]);
  return <MyServices />;
}