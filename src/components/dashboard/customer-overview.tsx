"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CalendarCheck, CheckCircle2, Clock, Search, XCircle } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { StatCard } from "@/components/dashboard/stat-card";
import { apiFetch } from "@/lib/api";
import type { BookingStatus, CustomerBooking } from "@/lib/types";
import { cn } from "@/lib/utils";

const statusStyle: Record<BookingStatus, string> = {
  pending: "bg-amber-100 text-amber-800",
  accepted: "bg-green-100 text-green-800",
  rejected: "bg-red-100 text-red-800",
  cancelled: "bg-muted text-muted-foreground",
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", { dateStyle: "medium", timeZone: "UTC" });
}

export function CustomerOverview({ name }: { name: string }) {
  const [bookings, setBookings] = useState<CustomerBooking[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    apiFetch<{ data: CustomerBooking[] }>("/api/bookings")
      .then((body) => setBookings(body.data))
      .catch(() => setFailed(true));
  }, []);

  const count = (status: BookingStatus) => bookings?.filter((b) => b.status === status).length ?? 0;
  const recent = bookings?.slice(0, 3) ?? [];

  return (
    <div>
      <h1 className="text-3xl font-semibold">Customer overview</h1>
      <p className="mt-1 text-muted-foreground">
        Welcome back, {name}. Track your wedding service requests at a glance.
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total requests" value={bookings ? bookings.length : "-"} icon={CalendarCheck} />
        <StatCard label="Pending" value={bookings ? count("pending") : "-"} icon={Clock} tone="amber" />
        <StatCard label="Accepted" value={bookings ? count("accepted") : "-"} icon={CheckCircle2} tone="green" />
        <StatCard label="Rejected" value={bookings ? count("rejected") : "-"} icon={XCircle} tone="red" />
      </div>

      <section className="mt-8 rounded-2xl border bg-card p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold">Recent booking requests</h2>
          <div className="flex gap-2">
            <Link href="/dashboard/customer/bookings" className={cn(buttonVariants({ variant: "outline", size: "sm" }))}>
              Manage all
            </Link>
            <Link href="/services" className={cn(buttonVariants({ size: "sm" }))}>
              <Search className="size-4" />
              Browse services
            </Link>
          </div>
        </div>

        <div className="mt-4">
          {failed ? (
            <p className="py-8 text-center text-sm text-muted-foreground">Could not load your bookings.</p>
          ) : bookings === null ? (
            <div className="h-24 animate-pulse rounded-xl bg-muted" />
          ) : recent.length === 0 ? (
            <div className="rounded-xl border border-dashed p-8 text-center">
              <p className="font-medium">No booking requests yet</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Explore the marketplace to send your first inquiry.
              </p>
              <Link href="/services" className={cn(buttonVariants(), "mt-4")}>
                Explore services
              </Link>
            </div>
          ) : (
            <ul className="divide-y">
              {recent.map((b) => (
                <li key={b._id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{b.service?.serviceName ?? "Service no longer available"}</p>
                    <p className="text-xs text-muted-foreground">
                      Event {formatDate(b.eventDate)} · {b.eventLocation}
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