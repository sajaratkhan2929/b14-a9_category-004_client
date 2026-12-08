"use client";

import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { apiFetch } from "@/lib/api";
import type { AdminTransaction } from "@/lib/types";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 10;

const statusStyle: Record<AdminTransaction["status"], string> = {
  pending: "bg-amber-100 text-amber-800",
  paid: "bg-green-100 text-green-800",
  failed: "bg-red-100 text-red-800",
  expired: "bg-muted text-muted-foreground",
};

const fieldClass =
  "rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring";

interface ListResponse {
  data: AdminTransaction[];
  total: number;
  page: number;
  totalPages: number;
}

function formatMoney(amount: number, currency: string) {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency.toUpperCase(),
    }).format(amount);
  } catch {
    return `${amount} ${currency.toUpperCase()}`;
  }
}

export function AdminTransactions() {
  const [status, setStatus] = useState<"" | AdminTransaction["status"]>("");
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<AdminTransaction[] | null>(null);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [failed, setFailed] = useState(false);

  const load = useCallback(async () => {
    setFailed(false);
    setItems(null);
    try {
      const params = new URLSearchParams({ page: String(page), limit: String(PAGE_SIZE) });
      if (status) params.set("status", status);
      const body = await apiFetch<ListResponse>(`/api/admin/transactions?${params.toString()}`);
      setItems(body.data);
      setTotal(body.total);
      setTotalPages(body.totalPages);
    } catch {
      setFailed(true);
    }
  }, [page, status]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div>
      <h1 className="text-2xl font-semibold">Transactions</h1>
      <p className="mt-1 text-muted-foreground">Premium subscription payments from vendors.</p>

      <div className="mt-6 flex flex-wrap gap-3">
        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value as "" | AdminTransaction["status"]);
            setPage(1);
          }}
          className={fieldClass}
          aria-label="Filter by status"
        >
          <option value="">All statuses</option>
          <option value="paid">Paid</option>
          <option value="pending">Pending</option>
          <option value="failed">Failed</option>
          <option value="expired">Expired</option>
        </select>
        {items && (
          <p className="self-center text-sm text-muted-foreground">
            {total} {total === 1 ? "transaction" : "transactions"}
          </p>
        )}
      </div>

      <div className="mt-6">
        {failed ? (
          <div className="rounded-xl border p-10 text-center">
            <p className="font-medium">Could not load transactions</p>
            <Button className="mt-4" onClick={() => void load()}>
              Retry
            </Button>
          </div>
        ) : items === null ? (
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-14 animate-pulse rounded-lg bg-muted" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-xl border p-10 text-center">
            <p className="font-medium">No transactions found</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Payments appear here when vendors upgrade to Premium.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border">
            <table className="w-full text-left text-sm">
              <thead className="bg-muted/50 text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-medium">Vendor</th>
                  <th className="px-4 py-3 font-medium">Plan</th>
                  <th className="px-4 py-3 font-medium">Amount</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Date</th>
                </tr>
              </thead>
              <tbody>
                {items.map((tx) => (
                  <tr key={tx._id} className="border-t">
                    <td className="px-4 py-3">
                      <p className="font-medium">
                        {tx.vendor?.businessName || tx.vendor?.name || "Unknown vendor"}
                      </p>
                      {tx.vendor?.email && (
                        <p className="text-muted-foreground">{tx.vendor.email}</p>
                      )}
                    </td>
                    <td className="px-4 py-3 capitalize">{tx.plan}</td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {formatMoney(tx.amount, tx.currency)}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          "rounded-full px-2 py-0.5 text-xs font-medium capitalize",
                          statusStyle[tx.status] ?? "bg-muted text-muted-foreground",
                        )}
                      >
                        {tx.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {new Date(tx.createdAt).toLocaleString("en-US", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {items && totalPages > 1 && (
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