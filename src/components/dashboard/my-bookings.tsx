"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { apiFetch } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import type { BookingStatus, CustomerBooking } from "@/lib/types";
import { cn } from "@/lib/utils";

const statusStyle: Record<BookingStatus, string> = {
  pending: "bg-amber-100 text-amber-800",
  accepted: "bg-green-100 text-green-800",
  rejected: "bg-red-100 text-red-800",
  cancelled: "bg-muted text-muted-foreground",
};

const statusHint: Record<BookingStatus, string> = {
  pending: "Waiting for the vendor to respond.",
  accepted: "The vendor accepted your request.",
  rejected: "The vendor declined this request.",
  cancelled: "This request was cancelled.",
};

// Event dates are stored as UTC midnight, so show them in UTC to avoid a one-day shift.
function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}

export function MyBookings() {
  const [bookings, setBookings] = useState<CustomerBooking[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setFailed(false);
    setBookings(null);
    try {
      const body = await apiFetch<{ data: CustomerBooking[] }>("/api/bookings");
      setBookings(body.data);
    } catch {
      setFailed(true);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function cancel(booking: CustomerBooking) {
    setBusyId(booking._id);
    try {
      await apiFetch(`/api/bookings/${booking._id}/cancel`, { method: "PATCH" });
      setBookings((prev) =>
        prev ? prev.map((b) => (b._id === booking._id ? { ...b, status: "cancelled" } : b)) : prev,
      );
      toast.success("Booking cancelled");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not cancel the booking");
    } finally {
      setBusyId(null);
      setConfirmId(null);
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold">My bookings</h1>
      <p className="mt-1 text-muted-foreground">Track the requests you sent to vendors.</p>

      <div className="mt-6 space-y-4">
        {failed ? (
          <div className="rounded-xl border p-10 text-center">
            <p className="font-medium">Could not load your bookings</p>
            <Button className="mt-4" onClick={() => void load()}>
              Retry
            </Button>
          </div>
        ) : bookings === null ? (
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-32 animate-pulse rounded-xl bg-muted" />
          ))
        ) : bookings.length === 0 ? (
          <div className="rounded-xl border p-10 text-center">
            <p className="font-medium">You have no bookings yet</p>
            <Link href="/services" className={cn(buttonVariants(), "mt-4")}>
              Browse services
            </Link>
          </div>
        ) : (
          bookings.map((booking) => {
            const vendorName = booking.vendor?.businessName || booking.vendor?.name || "Vendor";
            const busy = busyId === booking._id;
            return (
              <article
                key={booking._id}
                className="flex flex-col gap-4 rounded-xl border bg-card p-4 sm:flex-row"
              >
                <div className="relative h-32 w-full shrink-0 overflow-hidden rounded-lg bg-muted sm:w-44">
                  {booking.service?.image && (
                    <Image
                      src={booking.service.image}
                      alt={booking.service.serviceName ?? "Service"}
                      fill
                      sizes="176px"
                      className="object-cover"
                    />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="truncate text-lg font-semibold">
                      {booking.service?.serviceName ?? "Service no longer available"}
                    </h2>
                    <span
                      className={cn(
                        "rounded-full px-2 py-0.5 text-xs font-medium capitalize",
                        statusStyle[booking.status] ?? "bg-muted text-muted-foreground",
                      )}
                    >
                      {booking.status}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {vendorName}
                    {booking.service?.price !== undefined &&
                      ` · ${formatPrice(booking.service.price)}`}
                  </p>
                  <p className="mt-2 text-sm">
                    <span className="font-medium">Event:</span> {formatDate(booking.eventDate)} ·{" "}
                    {booking.eventLocation}
                  </p>
                  {booking.message && (
                    <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                      &ldquo;{booking.message}&rdquo;
                    </p>
                  )}
                  <p className="mt-1 text-xs text-muted-foreground">{statusHint[booking.status]}</p>

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    {booking.service?._id && (
                      <Link
                        href={`/services/${booking.service._id}`}
                        className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
                      >
                        View service
                      </Link>
                    )}

                    {booking.status === "pending" &&
                      (confirmId === booking._id ? (
                        <>
                          <span className="text-sm">Cancel this request?</span>
                          <Button
                            variant="destructive"
                            size="sm"
                            disabled={busy}
                            onClick={() => void cancel(booking)}
                          >
                            {busy ? "Cancelling..." : "Yes, cancel"}
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => setConfirmId(null)}>
                            Keep it
                          </Button>
                        </>
                      ) : (
                        <Button variant="ghost" size="sm" onClick={() => setConfirmId(booking._id)}>
                          Cancel request
                        </Button>
                      ))}
                  </div>
                </div>
              </article>
            );
          })
        )}
      </div>
    </div>
  );
}