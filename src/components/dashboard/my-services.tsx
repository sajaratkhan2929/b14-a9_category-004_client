"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { apiFetch } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import type { ServiceStatus, VendorService } from "@/lib/types";
import { cn } from "@/lib/utils";

const statusStyle: Record<ServiceStatus, string> = {
  pending: "bg-amber-100 text-amber-800",
  approved: "bg-green-100 text-green-800",
  rejected: "bg-red-100 text-red-800",
};

const statusHint: Record<ServiceStatus, string> = {
  pending: "Waiting for admin review. Not visible to customers yet.",
  approved: "Approved by an admin.",
  rejected: "Rejected by an admin. Not visible to customers.",
};

export function MyServices() {
  const [services, setServices] = useState<VendorService[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setFailed(false);
    setServices(null);
    try {
      const body = (await apiFetch("/api/vendor/services")) as { data: VendorService[] };
      setServices(body.data);
    } catch {
      setFailed(true);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function toggle(service: VendorService) {
    setBusyId(service._id);
    try {
      await apiFetch(`/api/vendor/services/${service._id}/availability`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: !service.isActive }),
      });
      setServices((prev) =>
        prev ? prev.map((s) => (s._id === service._id ? { ...s, isActive: !s.isActive } : s)) : prev,
      );
      toast.success(service.isActive ? "Service deactivated" : "Service activated");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update availability");
    } finally {
      setBusyId(null);
    }
  }

  async function remove(service: VendorService) {
    setBusyId(service._id);
    try {
      await apiFetch(`/api/vendor/services/${service._id}`, { method: "DELETE" });
      setServices((prev) => (prev ? prev.filter((s) => s._id !== service._id) : prev));
      toast.success("Service deleted");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not delete the service");
    } finally {
      setBusyId(null);
      setConfirmId(null);
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">My services</h1>
          <p className="mt-1 text-muted-foreground">Manage the services you offer to couples.</p>
        </div>
        <Link href="/dashboard/vendor/services/new" className={cn(buttonVariants())}>
          Add service
        </Link>
      </div>

      <div className="mt-6 space-y-4">
        {failed ? (
          <div className="rounded-xl border p-10 text-center">
            <p className="font-medium">Could not load your services</p>
            <Button className="mt-4" onClick={() => void load()}>
              Retry
            </Button>
          </div>
        ) : services === null ? (
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-32 animate-pulse rounded-xl bg-muted" />
          ))
        ) : services.length === 0 ? (
          <div className="rounded-xl border p-10 text-center">
            <p className="font-medium">You have not added any services yet</p>
            <Link href="/dashboard/vendor/services/new" className={cn(buttonVariants(), "mt-4")}>
              Add your first service
            </Link>
          </div>
        ) : (
          services.map((service) => (
            <article key={service._id} className="flex flex-col gap-4 rounded-xl border bg-card p-4 sm:flex-row">
              <div className="relative h-32 w-full shrink-0 overflow-hidden rounded-lg bg-muted sm:w-44">
                {service.images[0] && (
                  <Image
                    src={service.images[0]}
                    alt={service.serviceName}
                    fill
                    sizes="176px"
                    className="object-cover"
                  />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="truncate text-lg font-semibold">{service.serviceName}</h2>
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-xs font-medium capitalize",
                      statusStyle[service.status],
                    )}
                  >
                    {service.status}
                  </span>
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-xs font-medium",
                      service.isActive ? "bg-sky-100 text-sky-800" : "bg-muted text-muted-foreground",
                    )}
                  >
                    {service.isActive ? "Available" : "Unavailable"}
                  </span>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">
                  {service.category} · {service.location} · {formatPrice(service.price)}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">{statusHint[service.status]}</p>
                <p className="mt-2 line-clamp-2 text-sm">{service.description}</p>

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <Link
                    href={`/dashboard/vendor/services/${service._id}/edit`}
                    className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
                  >
                    Edit
                  </Link>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={busyId === service._id}
                    onClick={() => void toggle(service)}
                  >
                    {service.isActive ? "Deactivate" : "Activate"}
                  </Button>

                  {confirmId === service._id ? (
                    <>
                      <span className="text-sm">Delete this service?</span>
                      <Button
                        variant="destructive"
                        size="sm"
                        disabled={busyId === service._id}
                        onClick={() => void remove(service)}
                      >
                        {busyId === service._id ? "Deleting..." : "Yes, delete"}
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => setConfirmId(null)}>
                        Cancel
                      </Button>
                    </>
                  ) : (
                    <Button variant="ghost" size="sm" onClick={() => setConfirmId(service._id)}>
                      Delete
                    </Button>
                  )}
                </div>
              </div>
            </article>
          ))
        )}
      </div>
    </div>
  );
}