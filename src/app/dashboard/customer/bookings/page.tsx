import { MyBookings } from "@/components/dashboard/my-bookings";
import { requireRole } from "@/lib/session";

export default async function MyBookingsPage() {
  await requireRole(["customer"]);
  return (
    <div className="mx-auto max-w-6xl p-4">
      <MyBookings />
    </div>
  );
}