"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CalendarCheck, Clock, Inbox, Store } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { StatCard } from "@/components/dashboard/stat-card";
import { apiFetch } from "@/lib/api";
import type { BookingStatus, VendorBooking, VendorService } from "@/lib/types";
import { cn } from "@/lib/utils";

const FREE_LIMIT = 3;

const statusStyle: Record<BookingStatus, string> = {
  pending: "bg-amber-100 text-amber-800",
  accepted: "bg-green-100 text-green-800",
  rejected: "bg-red-100 text-red-800",
  cancelled: "bg-muted text-muted-foreground",
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", { dateStyle: "medium", timeZone: "UTC" });
}

export function VendorOverview({ name, premium }: { name: string; premium: boolean }) {
  const [services, setServices] = useState<VendorService[] | null>(null);
  const [bookings, setBookings] = useState<VendorBooking[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    Promise.all([
      apiFetch<{ data: VendorService[] }>("/api/vendor/services"),
      apiFetch<{ data: VendorBooking[] }>("/api/vendor/bookings"),
    ])
      .then(([s, b]) => {
        setServices(s.data);
        setBookings(b.data);
      })
      .catch(() => setFailed(true));
  }, []);

  const ready = services !== null && bookings !== null;
  const activeCount = services?.filter((s) => s.isActive).length ?? 0;
  const pendingApproval = services?.filter((s) => s.status === "pending").length ?? 0;
  const pendingRequests = bookings?.filter((b) => b.status === "pending").length ?? 0;
  const accepted = bookings?.filter((b) => b.status === "accepted").length ?? 0;
  const recent = bookings?.slice(0, 3) ?? [];

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold">Vendor overview</h1>
          <p className="mt-1 text-muted-foreground">Welcome back, {name}. Here is how your business is doing.</p>
        </div>
        <Link href="/dashboard/vendor/services/new" className={cn(buttonVariants())}>
          Add service
        </Link>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Active services"
          value={ready ? (premium ? activeCount : `${activeCount} / ${FREE_LIMIT}`) : "-"}
          hint={premium ? "Unlimited on Premium" : "Free plan limit"}
          icon={Store}
        />
        <StatCard label="Awaiting approval" value={ready ? pendingApproval : "-"} icon={Clock} tone="amber" />
        <StatCard label="Pending requests" value={ready ? pendingRequests : "-"} icon={Inbox} tone="amber" />
        <StatCard label="Accepted bookings" value={ready ? accepted : "-"} icon={CalendarCheck} tone="green" />
      </div>

      <section className="mt-8 rounded-2xl border bg-card p-5 shadow-sm">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-semibold">Recent booking requests</h2>
          <Link href="/dashboard/vendor/bookings" className={cn(buttonVariants({ variant: "outline", size: "sm" }))}>
            View all
          </Link>
        </div>

        <div className="mt-4">
          {failed ? (
            <p className="py-8 text-center text-sm text-muted-foreground">Could not load your data.</p>
          ) : !ready ? (
            <div className="h-24 animate-pulse rounded-xl bg-muted" />
          ) : recent.length === 0 ? (
            <p className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
              No requests yet. They appear here when couples book your approved services.
            </p>
          ) : (
            <ul className="divide-y">
              {recent.map((b) => (
                <li key={b._id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{b.service?.serviceName ?? "Service"}</p>
                    <p className="text-xs text-muted-foreground">
                      {b.customer?.name ?? "Customer"} · {formatDate(b.eventDate)}
                    </p>
                  </div>
                  <span className={cn("rounded-full px-2 py-0.5 text-xs font-medium capitalize", statusStyle[b.status] ?? "bg-muted")}>
                    {b.status}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}