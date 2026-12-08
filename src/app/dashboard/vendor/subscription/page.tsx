import { SubscriptionCard } from "@/components/dashboard/subscription-card";
import { requireRole } from "@/lib/session";

export default async function SubscriptionPage() {
  await requireRole(["vendor"]);
  return (
    <div className="mx-auto max-w-3xl p-4">
      <SubscriptionCard />
    </div>
  );
}