"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { MapPin, Pencil, PlusCircle, Trash2 } from "lucide-react";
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

interface PlanUsage {
  plan: "free" | "premium";
  servicePostsUsed: number;
  servicePostLimit: number | null;
  canPostService: boolean;
}

const statusHint: Record<ServiceStatus, string> = {
  pending: "Waiting for admin review. Not visible to customers yet.",
  approved: "Approved by an admin.",
  rejected: "Rejected by an admin. Not visible to customers.",
};

function Switch({
  checked,
  disabled,
  onChange,
  label,
}: {
  checked: boolean;
  disabled?: boolean;
  onChange: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={onChange}
      className={cn(
        "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors disabled:opacity-50",
        checked ? "bg-primary" : "bg-muted-foreground/30",
      )}
    >
      <span
        className={cn(
          "inline-block size-5 rounded-full bg-white shadow transition-transform",
          checked ? "translate-x-5" : "translate-x-0.5",
        )}
      />
    </button>
  );
}

export function MyServices() {
  const [services, setServices] = useState<VendorService[] | null>(null);
  const [usage, setUsage] = useState<PlanUsage | null>(null);
  const [failed, setFailed] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setFailed(false);
    setServices(null);
    try {
      const [body, plan] = await Promise.all([
        apiFetch<{ data: VendorService[] }>("/api/vendor/services"),
        apiFetch<{ data: PlanUsage }>("/api/payments/subscription"),
      ]);
      setServices(body.data);
      setUsage(plan.data);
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
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold">My wedding services</h1>
          <p className="mt-1 text-muted-foreground">
            Edit service packages, track admin approval status, and toggle availability.
          </p>
        </div>
        {usage?.canPostService ? (
          <Link href="/dashboard/vendor/services/new" className={cn(buttonVariants())}>
            <PlusCircle className="size-4" />
            Add new service
          </Link>
        ) : (
          <Link href="/dashboard/vendor/subscription" className={cn(buttonVariants())}>
            <PlusCircle className="size-4" />
            Upgrade to add services
          </Link>
        )}
      </div>

      {usage && (
        <div className="mt-5 rounded-2xl border bg-card p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-medium">{usage.plan === "premium" ? "Premium: unlimited service posts" : "Free plan: lifetime service post limit"}</p>
            <p className="text-sm text-muted-foreground">{usage.plan === "premium" ? `${usage.servicePostsUsed} posts published` : `${Math.min(usage.servicePostsUsed, 3)} / 3 posts used`}</p>
          </div>
          {usage.plan === "free" && (
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted">
              <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${Math.min(100, (usage.servicePostsUsed / 3) * 100)}%` }} />
            </div>
          )}
          {!usage.canPostService && (
            <p className="mt-3 text-sm text-rose-800">You have reached the 3-post Free plan limit. Upgrade to Premium to publish another service. Your existing services can still be edited and managed.</p>
          )}
        </div>
      )}

      <div className="mt-6 space-y-4">
        {failed ? (
          <div className="rounded-2xl border bg-card p-10 text-center">
            <p className="font-medium">Could not load your services</p>
            <Button className="mt-4" onClick={() => void load()}>
              Retry
            </Button>
          </div>
        ) : services === null ? (
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl bg-muted" />
          ))
        ) : services.length === 0 ? (
          <div className="rounded-2xl border border-dashed bg-card p-10 text-center">
            <p className="font-medium">You have not added any services yet</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Your first service goes live after an admin approves it.
            </p>
            <Link href="/dashboard/vendor/services/new" className={cn(buttonVariants(), "mt-4")}>
              Add your first service
            </Link>
          </div>
        ) : (
          services.map((service) => {
            const busy = busyId === service._id;
            return (
              <article
                key={service._id}
                className="flex flex-col gap-4 rounded-2xl border bg-card p-4 shadow-sm sm:flex-row sm:items-center"
              >
                <div className="relative h-28 w-full shrink-0 overflow-hidden rounded-xl bg-muted sm:w-40">
                  {service.images[0] && (
                    <Image
                      src={service.images[0]}
                      alt={service.serviceName}
                      fill
                      sizes="160px"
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
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {service.category} · {formatPrice(service.price)}
                  </p>
                  <p className="mt-0.5 flex items-center gap-1 text-sm text-muted-foreground">
                    <MapPin className="size-3.5 text-rose-700" />
                    {service.location}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">{statusHint[service.status]}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                  <div className="flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm">
                    <span className={service.isActive ? "text-foreground" : "text-muted-foreground"}>
                      {service.isActive ? "Active" : "Inactive"}
                    </span>
                    <Switch
                      checked={service.isActive}
                      disabled={busy}
                      onChange={() => void toggle(service)}
                      label={`Toggle availability for ${service.serviceName}`}
                    />
                  </div>

                  <Link
                    href={`/dashboard/vendor/services/${service._id}/edit`}
                    className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
                  >
                    <Pencil className="size-3.5" />
                    Edit
                  </Link>

                  {confirmId === service._id ? (
                    <>
                      <span className="text-sm">Delete this service?</span>
                      <Button
                        variant="destructive"
                        size="sm"
                        disabled={busy}
                        onClick={() => void remove(service)}
                      >
                        {busy ? "Deleting..." : "Yes, delete"}
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => setConfirmId(null)}>
                        Cancel
                      </Button>
                    </>
                  ) : (
                    <Button variant="destructive" size="sm" onClick={() => setConfirmId(service._id)}>
                      <Trash2 className="size-3.5" />
                      Delete
                    </Button>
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