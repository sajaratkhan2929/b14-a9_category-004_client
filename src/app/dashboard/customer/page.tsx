import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { requireRole } from "@/lib/session";
import { cn } from "@/lib/utils";

export default async function CustomerDashboard() {
  const user = await requireRole(["customer"]);
  return (
    <div className="mx-auto max-w-6xl p-4">
      <h1 className="text-2xl font-semibold">Welcome, {user.name}</h1>
      <p className="text-muted-foreground">Customer dashboard</p>

      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/dashboard/customer/bookings" className={cn(buttonVariants())}>
          My bookings
        </Link>
      </div>
    </div>
  );
}