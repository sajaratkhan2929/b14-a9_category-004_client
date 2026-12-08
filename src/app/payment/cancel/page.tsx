import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function PaymentCancelPage() {
  return (
    <div className="mx-auto max-w-xl px-4 py-16">
      <div className="rounded-xl border bg-card p-8 text-center">
        <h1 className="text-2xl font-semibold">Payment cancelled</h1>
        <p className="mt-2 text-muted-foreground">You were not charged. You can upgrade whenever you are ready.</p>
        <Link href="/dashboard/vendor/subscription" className={cn(buttonVariants(), "mt-6")}>
          Back to subscription
        </Link>
      </div>
    </div>
  );
}