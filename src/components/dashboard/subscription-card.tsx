"use client";

import { useEffect, useState } from "react";
import { Check, Crown } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { apiFetch } from "@/lib/api";
import { cn } from "@/lib/utils";

const FREE_LIMIT = 3; // keep in sync with the server's free-plan limit

interface Subscription {
  plan: "free" | "premium";
  expiresAt: string | null;
  price: number;
  currency: string;
  servicePostsUsed: number;
  servicePostLimit: number | null;
  canPostService: boolean;
}

interface Payment {
  _id: string;
  plan: string;
  amount: number;
  currency: string;
  status: "pending" | "paid" | "failed" | "expired";
  createdAt: string;
}

const statusLabel: Record<Payment["status"], string> = {
  paid: "Completed",
  pending: "Pending",
  failed: "Failed",
  expired: "Cancelled",
};

const statusStyle: Record<Payment["status"], string> = {
  paid: "bg-green-100 text-green-800",
  pending: "bg-amber-100 text-amber-800",
  failed: "bg-red-100 text-red-800",
  expired: "bg-muted text-muted-foreground",
};

function formatMoney(amount: number, currency: string) {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency.toUpperCase(),
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `${amount} ${currency.toUpperCase()}`;
  }
}

const freeFeatures = ["Up to 3 service posts in total", "Basic vendor dashboard", "Booking request management"];
const premiumFeatures = [
  "Unlimited active services",
  "Premium vendor badge",
  "Featured partner placement",
  "All Free plan features",
];

function Features({ items }: { items: string[] }) {
  return (
    <ul className="mt-5 space-y-2.5 text-sm">
      {items.map((item) => (
        <li key={item} className="flex items-center gap-2">
          <Check className="size-4 shrink-0 text-rose-700" />
          {item}
        </li>
      ))}
    </ul>
  );
}

export function SubscriptionCard() {
  const [sub, setSub] = useState<Subscription | null>(null);
  const [payments, setPayments] = useState<Payment[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [redirecting, setRedirecting] = useState(false);

  useEffect(() => {
    Promise.all([
      apiFetch<{ data: Subscription }>("/api/payments/subscription"),
      apiFetch<{ data: Payment[] }>("/api/payments/history"),
    ])
      .then(([s, p]) => {
        setSub(s.data);
        setPayments(p.data);
      })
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

  if (failed) {
    return <p className="rounded-2xl border bg-card p-8 text-center">Could not load your plan. Please refresh the page.</p>;
  }
  if (!sub || !payments) {
    return <div className="h-96 animate-pulse rounded-2xl bg-muted" />;
  }

  const isPremium = sub.plan === "premium";
  const price = formatMoney(sub.price, sub.currency);

  return (
    <div>
      <h1 className="text-3xl font-semibold">Subscription plans</h1>
      <p className="mt-1 text-muted-foreground">
        Choose the plan that fits your wedding business. Premium unlocks unlimited services and featured placement.
      </p>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border bg-rose-50/60 p-5">
        <div>
          <p className="text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            Active plan status
          </p>
          <p className="mt-1 flex flex-wrap items-center gap-2 font-heading text-xl font-semibold">
            {isPremium ? "Premium plan" : "Free plan"}
            <span
              className={cn(
                "rounded-full px-2 py-0.5 font-sans text-xs font-medium",
                isPremium ? "bg-amber-100 text-amber-800" : "bg-rose-100 text-rose-800",
              )}
            >
              {isPremium ? "Unlimited service posts" : ` ${Math.max(0, FREE_LIMIT - sub.servicePostsUsed)} posts remaining`}
            </span>
          </p>
          {!isPremium && (
            <div className="mt-3 w-full max-w-sm">
              <div className="mb-1 flex justify-between text-xs text-muted-foreground">
                <span>Free service posts used</span>
                <span>{Math.min(sub.servicePostsUsed, FREE_LIMIT)} / {FREE_LIMIT}</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-rose-100">
                <div className="h-full rounded-full bg-rose-600 transition-all" style={{ width: `${Math.min(100, (sub.servicePostsUsed / FREE_LIMIT) * 100)}%` }} />
              </div>
              {!sub.canPostService && (
                <p className="mt-2 text-sm font-medium text-rose-800">You have used all 3 free service posts. Upgrade to Premium to publish more.</p>
              )}
            </div>
          )}
          {isPremium && sub.expiresAt && (
            <p className="mt-1 text-sm text-muted-foreground">
              Current billing period ends on{" "}
              {new Date(sub.expiresAt).toLocaleDateString("en-US", { dateStyle: "long" })}.
            </p>
          )}
        </div>
        {!isPremium && (
          <Button onClick={() => void upgrade()} disabled={redirecting}>
            <Crown className="size-4" />
            {redirecting ? "Redirecting to Stripe..." : "Upgrade to Premium"}
          </Button>
        )}
      </div>

      <div className="mt-6 grid gap-5 md:grid-cols-2">
        <div
          className={cn(
            "rounded-2xl border bg-card p-6 shadow-sm",
            !isPremium && "border-primary/60",
          )}
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-semibold">Free plan</h2>
            {!isPremium && (
              <span className="rounded-full bg-rose-100 px-2 py-0.5 text-xs font-medium text-rose-800">
                Current plan
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-muted-foreground">Ideal for boutique vendors getting started on WedPlan.</p>
          <p className="mt-4 font-heading text-4xl font-semibold">
            $0 <span className="font-sans text-sm font-normal text-muted-foreground">/ month</span>
          </p>
          <Features items={freeFeatures} />
        </div>

        <div
          className={cn(
            "rounded-2xl border bg-gradient-to-br from-amber-50 to-rose-50 p-6 shadow-sm",
            isPremium ? "border-amber-300" : "border-amber-200",
          )}
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-lg font-semibold">
              <Crown className="size-4 text-amber-600" />
              Premium plan
            </h2>
            <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800">
              {isPremium ? "Active plan" : "Recommended"}
            </span>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Built for established wedding studios scaling bookings.
          </p>
          <p className="mt-4 font-heading text-4xl font-semibold">
            {price} <span className="font-sans text-sm font-normal text-muted-foreground">/ month</span>
          </p>
          <Features items={premiumFeatures} />
          {!isPremium && (
            <Button className="mt-6 w-full" onClick={() => void upgrade()} disabled={redirecting}>
              <Crown className="size-4" />
              {redirecting ? "Redirecting to Stripe..." : "Upgrade to Premium"}
            </Button>
          )}
        </div>
      </div>

      <section className="mt-6 rounded-2xl border bg-card p-6 shadow-sm">
        <h2 className="text-lg font-semibold">Your payment history</h2>
        {payments.length === 0 ? (
          <p className="mt-4 rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">
            No payments yet. Your Premium payments will appear here.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="py-2 pr-4 font-medium">Plan</th>
                  <th className="py-2 pr-4 font-medium">Amount</th>
                  <th className="py-2 pr-4 font-medium">Status</th>
                  <th className="py-2 font-medium">Date</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((p) => (
                  <tr key={p._id} className="border-t">
                    <td className="py-3 pr-4 capitalize">{p.plan}</td>
                    <td className="py-3 pr-4">{formatMoney(p.amount, p.currency)}</td>
                    <td className="py-3 pr-4">
                      <span
                        className={cn(
                          "rounded-full px-2 py-0.5 text-xs font-medium",
                          statusStyle[p.status] ?? "bg-muted text-muted-foreground",
                        )}
                      >
                        {statusLabel[p.status] ?? p.status}
                      </span>
                    </td>
                    <td className="py-3 whitespace-nowrap">
                      {new Date(p.createdAt).toLocaleDateString("en-US", { dateStyle: "medium" })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}