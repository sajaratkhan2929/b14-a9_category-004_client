"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { apiFetch } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import type { BookingStatus, VendorBooking } from "@/lib/types";
import { cn } from "@/lib/utils";

const statusStyle: Record<BookingStatus, string> = {
  pending: "bg-amber-100 text-amber-800",
  accepted: "bg-green-100 text-green-800",
  rejected: "bg-red-100 text-red-800",
  cancelled: "bg-muted text-muted-foreground",
};

const fieldClass =
  "rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring";

// Event dates are stored as UTC midnight, so show them in UTC to avoid a one-day shift.
function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}

export function VendorBookings() {
  const [filter, setFilter] = useState<"" | BookingStatus>("");
  const [bookings, setBookings] = useState<VendorBooking[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmRejectId, setConfirmRejectId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setFailed(false);
    setBookings(null);
    try {
      const query = filter ? `?status=${filter}` : "";
      const body = await apiFetch<{ data: VendorBooking[] }>(`/api/vendor/bookings${query}`);
      setBookings(body.data);
    } catch {
      setFailed(true);
    }
  }, [filter]);

  useEffect(() => {
    void load();
  }, [load]);

  async function respond(booking: VendorBooking, status: "accepted" | "rejected") {
    setBusyId(booking._id);
    try {
      await apiFetch(`/api/vendor/bookings/${booking._id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      toast.success(status === "accepted" ? "Request accepted" : "Request rejected");
      setConfirmRejectId(null);
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update the request");
      // The request may have been cancelled meanwhile, so refresh the list.
      await load();
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Booking requests</h1>
          <p className="mt-1 text-muted-foreground">Review requests for your services.</p>
        </div>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value as "" | BookingStatus)}
          className={fieldClass}
          aria-label="Filter by status"
        >
          <option value="">All requests</option>
          <option value="pending">Pending</option>
          <option value="accepted">Accepted</option>
          <option value="rejected">Rejected</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      <div className="mt-6 space-y-4">
        {failed ? (
          <div className="rounded-xl border p-10 text-center">
            <p className="font-medium">Could not load booking requests</p>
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
            <p className="font-medium">
              {filter ? "No requests with this status" : "No booking requests yet"}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Requests appear here when customers book your approved services.
            </p>
          </div>
        ) : (
          bookings.map((booking) => {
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
                  {booking.service?.price !== undefined && (
                    <p className="mt-1 text-sm text-muted-foreground">
                      {formatPrice(booking.service.price)}
                    </p>
                  )}
                  <p className="mt-2 text-sm">
                    <span className="font-medium">Customer:</span>{" "}
                    {booking.customer?.name ?? "Unknown"}
                    {booking.customer?.email ? ` (${booking.customer.email})` : ""}
                  </p>
                  <p className="mt-1 text-sm">
                    <span className="font-medium">Event:</span> {formatDate(booking.eventDate)} ·{" "}
                    {booking.eventLocation}
                  </p>
                  {booking.message && (
                    <p className="mt-1 line-clamp-3 text-sm text-muted-foreground">
                      &ldquo;{booking.message}&rdquo;
                    </p>
                  )}

                  {booking.status === "pending" && (
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      {confirmRejectId === booking._id ? (
                        <>
                          <span className="text-sm">Reject this request?</span>
                          <Button
                            variant="destructive"
                            size="sm"
                            disabled={busy}
                            onClick={() => void respond(booking, "rejected")}
                          >
                            {busy ? "Rejecting..." : "Yes, reject"}
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => setConfirmRejectId(null)}>
                            Cancel
                          </Button>
                        </>
                      ) : (
                        <>
                          <Button size="sm" disabled={busy} onClick={() => void respond(booking, "accepted")}>
                            {busy ? "Saving..." : "Accept"}
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={busy}
                            onClick={() => setConfirmRejectId(booking._id)}
                          >
                            Reject
                          </Button>
                        </>
                      )}
                    </div>
                  )}
                </div>
              </article>
            );
          })
        )}
      </div>
    </div>
  );
}