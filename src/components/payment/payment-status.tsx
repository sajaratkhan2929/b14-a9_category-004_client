"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { buttonVariants } from "@/components/ui/button";
import { apiFetch } from "@/lib/api";
import { cn } from "@/lib/utils";

type View = "checking" | "confirmed" | "waiting" | "failed" | "error";

const POLL_MS = 2000;
const MAX_TRIES = 10;
const FAILED_STATES = ["failed", "cancelled", "expired"];

export function PaymentStatus() {
  const sessionId = useSearchParams().get("session_id");
  const [view, setView] = useState<View>(sessionId ? "checking" : "error");

  useEffect(() => {
    if (!sessionId) return;
    let cancelled = false;

    (async () => {
      for (let i = 0; i < MAX_TRIES; i++) {
        try {
          const body = await apiFetch<{ data: { status: string } }>(
            `/api/payments/session-status?session_id=${encodeURIComponent(sessionId)}`,
          );
          if (cancelled) return;
          const status = body.data.status;
          if (FAILED_STATES.includes(status)) return setView("failed");
          if (status !== "pending") return setView("confirmed");
        } catch {
          if (!cancelled) return setView("error");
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
      title: "Payment successful",
      text: "Your Premium plan is active. Thank you for upgrading.",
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
    <div className="rounded-xl border bg-card p-8 text-center">
      <h1 className="text-2xl font-semibold">{content[view].title}</h1>
      <p className="mt-2 text-muted-foreground">{content[view].text}</p>
      <Link href="/dashboard/vendor/subscription" className={cn(buttonVariants(), "mt-6")}>
        Go to subscription
      </Link>
    </div>
  );
}