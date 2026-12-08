import { VendorBookings } from "@/components/dashboard/vendor-bookings";
import { requireRole } from "@/lib/session";

export default async function VendorBookingsPage() {
  await requireRole(["vendor"]);
  return (
    <div className="mx-auto max-w-6xl p-4">
      <VendorBookings />
    </div>
  );
}