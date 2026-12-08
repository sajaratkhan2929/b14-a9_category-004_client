"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import type { AdminStats as Stats } from "@/lib/types";

export function AdminStats() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    apiFetch<{ data: Stats }>("/api/admin/stats")
      .then((body) => setStats(body.data))
      .catch(() => setFailed(true));
  }, []);

  if (failed) {
    return <p className="mt-6 text-sm text-muted-foreground">Could not load platform stats.</p>;
  }

  if (!stats) {
    return (
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-24 animate-pulse rounded-xl bg-muted" />
        ))}
      </div>
    );
  }

  const cards = [
    { label: "Total users", value: stats.totalUsers, href: "/dashboard/admin/users" },
    { label: "Vendors", value: stats.totalVendors, href: "/dashboard/admin/users" },
    { label: "Customers", value: stats.totalCustomers, href: "/dashboard/admin/users" },
    { label: "Total services", value: stats.totalServices, href: "/dashboard/admin/services" },
    { label: "Pending services", value: stats.pendingServices, href: "/dashboard/admin/services" },
    { label: "Transactions", value: stats.totalTransactions, href: "/dashboard/admin/transactions" },
  ];

  return (
    <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {cards.map((card) => (
        <Link
          key={card.label}
          href={card.href}
          className="rounded-xl border bg-card p-5 transition-colors hover:bg-muted/50"
        >
          <p className="text-sm text-muted-foreground">{card.label}</p>
          <p className="mt-2 text-3xl font-semibold">{card.value}</p>
        </Link>
      ))}
    </div>
  );
}