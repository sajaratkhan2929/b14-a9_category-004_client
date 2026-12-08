"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { apiFetch } from "@/lib/api";

interface Subscription {
  plan: "free" | "premium";
  expiresAt: string | null;
}

export function SubscriptionCard() {
  const [sub, setSub] = useState<Subscription | null>(null);
  const [failed, setFailed] = useState(false);
  const [redirecting, setRedirecting] = useState(false);

  useEffect(() => {
    apiFetch<{ data: Subscription }>("/api/payments/subscription")
      .then((body) => setSub(body.data))
      .catch(() => setFailed(true));
  }, []);

  async function upgrade() {
    setRedirecting(true);
    try {
      const body = await apiFetch<{ url: string }>("/api/payments/checkout-session", {
        method: "POST",
      });
      window.location.href = body.url;
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not start checkout");
      setRedirecting(false);
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold">Subscription</h1>
      <p className="mt-1 text-muted-foreground">
        Premium removes the free-plan limit on active services.
      </p>

      <div className="mt-6 rounded-xl border bg-card p-6">
        {failed ? (
          <p className="font-medium">Could not load your plan. Please refresh the page.</p>
        ) : !sub ? (
          <div className="h-24 animate-pulse rounded-lg bg-muted" />
        ) : sub.plan === "premium" ? (
          <div>
            <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800">
              Premium
            </span>
            <p className="mt-3 font-medium">You are on the Premium plan.</p>
            {sub.expiresAt && (
              <p className="mt-1 text-sm text-muted-foreground">
                Current period ends on {new Date(sub.expiresAt).toLocaleDateString("en-US", { dateStyle: "long" })}.
              </p>
            )}
          </div>
        ) : (
          <div>
            <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium">Free</span>
            <p className="mt-3 font-medium">You are on the Free plan.</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Upgrade to publish more active services. You will pay on Stripe&apos;s secure checkout page.
            </p>
            <Button className="mt-4" onClick={() => void upgrade()} disabled={redirecting}>
              {redirecting ? "Redirecting to Stripe..." : "Upgrade to Premium"}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}