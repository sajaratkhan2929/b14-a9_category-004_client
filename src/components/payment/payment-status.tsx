"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { apiFetch } from "@/lib/api";
import { cn } from "@/lib/utils";

type View = "checking" | "confirmed" | "waiting" | "failed" | "error";

interface PaymentInfo {
  status: string;
  plan: string;
  amount: number;
  currency: string;
}

const POLL_MS = 2000;
const MAX_TRIES = 10;
const FAILED_STATES = ["failed", "cancelled", "expired"];

export function PaymentStatus() {
  const sessionId = useSearchParams().get("session_id");
  const [view, setView] = useState<View>(sessionId ? "checking" : "error");
  const [info, setInfo] = useState<PaymentInfo | null>(null);

  useEffect(() => {
    if (!sessionId) return;
    let cancelled = false;

    (async () => {
      for (let i = 0; i < MAX_TRIES; i++) {
        try {
          const body = await apiFetch<{ data: PaymentInfo }>(
            `/api/payments/session-status?session_id=${encodeURIComponent(sessionId)}`,
          );
          if (cancelled) return;
          setInfo(body.data);
          if (FAILED_STATES.includes(body.data.status)) return setView("failed");
          // Only the verified webhook's "paid" state may show a successful payment.
          // Unknown or future statuses must never be presented as confirmed.
          if (body.data.status === "paid") return setView("confirmed");
        } catch {
          if (!cancelled) setView("error");
          return;
        }
        await new Promise((resolve) => setTimeout(resolve, POLL_MS));
      }
      if (!cancelled) setView("waiting");
    })();

    return () => {
      cancelled = true;
    };
  }, [sessionId]);

  const content: Record<View, { title: string; text: string }> = {
    checking: { title: "Confirming your payment...", text: "This usually takes a few seconds." },
    confirmed: {
      title: "Welcome to WedPlan Premium!",
      text: "Your Stripe payment is verified and your Premium vendor benefits are now active.",
    },
    waiting: {
      title: "Payment received, still processing",
      text: "Stripe has not confirmed it yet. Premium turns on automatically once it does. Check your subscription page in a minute.",
    },
    failed: { title: "Payment did not complete", text: "You were not charged. You can try again any time." },
    error: {
      title: "Could not check your payment",
      text: "Please sign in as the vendor who paid, then open your subscription page to see your plan.",
    },
  };

  return (
    <div className="rounded-2xl border bg-card p-8 text-center shadow-sm">
      {view === "confirmed" && (
        <span className="mx-auto mb-4 flex size-12 items-center justify-center rounded-full bg-green-100 text-green-700">
          <CheckCircle2 className="size-6" />
        </span>
      )}
      <h1 className="text-2xl font-semibold">{content[view].title}</h1>
      <p className="mt-2 text-sm text-muted-foreground">{content[view].text}</p>

      {view === "confirmed" && info && (
        <dl className="mt-6 divide-y rounded-xl border text-left text-sm">
          <div className="flex justify-between px-4 py-3">
            <dt className="text-muted-foreground">Plan</dt>
            <dd className="font-medium capitalize">{info.plan}</dd>
          </div>
          <div className="flex justify-between px-4 py-3">
            <dt className="text-muted-foreground">Amount</dt>
            <dd className="font-medium">
              {new Intl.NumberFormat("en-US", {
                style: "currency",
                currency: info.currency.toUpperCase(),
              }).format(info.amount)}
            </dd>
          </div>
          <div className="flex justify-between px-4 py-3">
            <dt className="text-muted-foreground">Transaction status</dt>
            <dd>
              <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-800">
                Completed
              </span>
            </dd>
          </div>
        </dl>
      )}

      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link href="/dashboard/vendor/subscription" className={cn(buttonVariants())}>
          View subscription
        </Link>
        {view === "confirmed" && (
          <Link
            href="/dashboard/vendor/services/new"
            className={cn(buttonVariants({ variant: "outline" }))}
          >
            Publish a service
          </Link>
        )}
      </div>
    </div>
  );
}