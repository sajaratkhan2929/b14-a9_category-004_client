import { Suspense } from "react";
import { PaymentStatus } from "@/components/payment/payment-status";

export default function PaymentSuccessPage() {
  return (
    <div className="mx-auto max-w-xl px-4 py-16">
      <Suspense fallback={<div className="h-40 animate-pulse rounded-xl bg-muted" />}>
        <PaymentStatus />
      </Suspense>
    </div>
  );
}