"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { apiFetch } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import type { AdminService, ServiceStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 10;

const statusStyle: Record<ServiceStatus, string> = {
  pending: "bg-amber-100 text-amber-800",
  approved: "bg-green-100 text-green-800",
  rejected: "bg-red-100 text-red-800",
};

const fieldClass =
  "rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring";

interface ListResponse {
  data: AdminService[];
  total: number;
  page: number;
  totalPages: number;
}

export function AdminServices() {
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"" | ServiceStatus>("");
  const [page, setPage] = useState(1);

  const [services, setServices] = useState<AdminService[] | null>(null);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [failed, setFailed] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);

  // Wait 400 ms after typing stops before searching.
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const load = useCallback(async () => {
    setFailed(false);
    setServices(null);
    try {
      const params = new URLSearchParams({ page: String(page), limit: String(PAGE_SIZE) });
      if (search) params.set("search", search);
      if (status) params.set("status", status);
      const body = (await apiFetch(`/api/admin/services?${params.toString()}`)) as ListResponse;
      setServices(body.data);
      setTotal(body.total);
      setTotalPages(body.totalPages);
    } catch {
      setFailed(true);
    }
  }, [page, search, status]);

  useEffect(() => {
    void load();
  }, [load]);

  async function changeStatus(service: AdminService, next: ServiceStatus) {
    setBusyId(service._id);
    try {
      await apiFetch(`/api/admin/services/${service._id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: next }),
      });
      toast.success(`Service ${next}`);
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update the service");
    } finally {
      setBusyId(null);
    }
  }

  async function remove(service: AdminService) {
    setBusyId(service._id);
    try {
      await apiFetch(`/api/admin/services/${service._id}`, { method: "DELETE" });
      toast.success("Service deleted");
      setConfirmId(null);
      // Go back a page if we just removed the last item on this one.
      if (services && services.length === 1 && page > 1) setPage(page - 1);
      else await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not delete the service");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold">Manage services</h1>
      <p className="mt-1 text-muted-foreground">
        Approve, reject or remove services. Only approved, active services are shown to customers.
      </p>

      <div className="mt-6 flex flex-wrap gap-3">
        <Input
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder="Search by service name"
          className="max-w-xs"
          aria-label="Search services"
        />
        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value as "" | ServiceStatus);
            setPage(1);
          }}
          className={fieldClass}
          aria-label="Filter by status"
        >
          <option value="">All statuses</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
        {services && (
          <p className="self-center text-sm text-muted-foreground">
            {total} {total === 1 ? "service" : "services"}
          </p>
        )}
      </div>

      <div className="mt-6 space-y-4">
        {failed ? (
          <div className="rounded-xl border p-10 text-center">
            <p className="font-medium">Could not load services</p>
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
            <p className="font-medium">No services found</p>
            <p className="mt-1 text-sm text-muted-foreground">Try a different search or filter.</p>
          </div>
        ) : (
          services.map((service) => {
            const busy = busyId === service._id;
            return (
              <article
                key={service._id}
                className="flex flex-col gap-4 rounded-xl border bg-card p-4 sm:flex-row"
              >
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
                    {!service.isActive && (
                      <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                        Unavailable
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {service.category} · {service.location} · {formatPrice(service.price)}
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Vendor: {service.vendor?.businessName || service.vendor?.name || "Unknown"}
                    {service.vendor?.email ? ` (${service.vendor.email})` : ""}
                  </p>
                  <p className="mt-2 line-clamp-2 text-sm">{service.description}</p>

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    {service.status !== "approved" && (
                      <Button size="sm" disabled={busy} onClick={() => void changeStatus(service, "approved")}>
                        Approve
                      </Button>
                    )}
                    {service.status !== "rejected" && (
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={busy}
                        onClick={() => void changeStatus(service, "rejected")}
                      >
                        Reject
                      </Button>
                    )}

                    {confirmId === service._id ? (
                      <>
                        <span className="text-sm">
                          Delete this service? Open bookings will be cancelled.
                        </span>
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
                      <Button variant="ghost" size="sm" onClick={() => setConfirmId(service._id)}>
                        Delete
                      </Button>
                    )}
                  </div>
                </div>
              </article>
            );
          })
        )}
      </div>

      {services && totalPages > 1 && (
        <div className="mt-6 flex items-center justify-center gap-3">
          <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>
            Previous
          </Button>
          <span className="text-sm text-muted-foreground">
            Page {page} of {totalPages}
          </span>
          <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>
            Next
          </Button>
        </div>
      )}
    </div>
  );
}
