"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { apiFetch } from "@/lib/api";
import type { AdminUser } from "@/lib/types";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 10;

const roleStyle: Record<AdminUser["role"], string> = {
  admin: "bg-purple-100 text-purple-800",
  vendor: "bg-sky-100 text-sky-800",
  customer: "bg-muted text-foreground",
};

const fieldClass =
  "rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring";

interface ListResponse {
  data: AdminUser[];
  total: number;
  page: number;
  totalPages: number;
}

export function AdminUsers() {
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [role, setRole] = useState<"" | AdminUser["role"]>("");
  const [page, setPage] = useState(1);

  const [users, setUsers] = useState<AdminUser[] | null>(null);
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
    setUsers(null);
    try {
      const params = new URLSearchParams({ page: String(page), limit: String(PAGE_SIZE) });
      if (search) params.set("search", search);
      if (role) params.set("role", role);
      const body = await apiFetch<ListResponse>(`/api/admin/users?${params.toString()}`);
      setUsers(body.data);
      setTotal(body.total);
      setTotalPages(body.totalPages);
    } catch {
      setFailed(true);
    }
  }, [page, search, role]);

  useEffect(() => {
    void load();
  }, [load]);

  async function setBlocked(user: AdminUser, isBlocked: boolean) {
    setBusyId(user._id);
    try {
      await apiFetch(`/api/admin/users/${user._id}/block`, {
        method: "PATCH",
        body: JSON.stringify({ isBlocked }),
      });
      setUsers((prev) =>
        prev ? prev.map((u) => (u._id === user._id ? { ...u, isBlocked } : u)) : prev,
      );
      toast.success(isBlocked ? "User blocked" : "User unblocked");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update the user");
    } finally {
      setBusyId(null);
      setConfirmId(null);
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold">Manage users</h1>
      <p className="mt-1 text-muted-foreground">
        Search accounts and block or unblock vendors and customers.
      </p>

      <div className="mt-6 flex flex-wrap gap-3">
        <Input
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder="Search by name or email"
          className="max-w-xs"
          aria-label="Search users"
        />
        <select
          value={role}
          onChange={(e) => {
            setRole(e.target.value as "" | AdminUser["role"]);
            setPage(1);
          }}
          className={fieldClass}
          aria-label="Filter by role"
        >
          <option value="">All roles</option>
          <option value="vendor">Vendors</option>
          <option value="customer">Customers</option>
          <option value="admin">Admins</option>
        </select>
        {users && (
          <p className="self-center text-sm text-muted-foreground">
            {total} {total === 1 ? "user" : "users"}
          </p>
        )}
      </div>

      <div className="mt-6">
        {failed ? (
          <div className="rounded-xl border p-10 text-center">
            <p className="font-medium">Could not load users</p>
            <Button className="mt-4" onClick={() => void load()}>
              Retry
            </Button>
          </div>
        ) : users === null ? (
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-14 animate-pulse rounded-lg bg-muted" />
            ))}
          </div>
        ) : users.length === 0 ? (
          <div className="rounded-xl border p-10 text-center">
            <p className="font-medium">No users found</p>
            <p className="mt-1 text-sm text-muted-foreground">Try a different search or filter.</p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border">
            <table className="w-full text-left text-sm">
              <thead className="bg-muted/50 text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-medium">User</th>
                  <th className="px-4 py-3 font-medium">Role</th>
                  <th className="px-4 py-3 font-medium">Plan</th>
                  <th className="px-4 py-3 font-medium">Joined</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Action</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => {
                  const busy = busyId === user._id;
                  return (
                    <tr key={user._id} className="border-t">
                      <td className="px-4 py-3">
                        <p className="font-medium">{user.name || "No name"}</p>
                        <p className="text-muted-foreground">{user.email}</p>
                        {user.businessName && (
                          <p className="text-xs text-muted-foreground">{user.businessName}</p>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={cn(
                            "rounded-full px-2 py-0.5 text-xs font-medium capitalize",
                            roleStyle[user.role],
                          )}
                        >
                          {user.role}
                        </span>
                      </td>
                      <td className="px-4 py-3 capitalize">
                        {user.role === "vendor" ? (user.subscriptionPlan ?? "free") : "-"}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        {user.createdAt
                          ? new Date(user.createdAt).toLocaleDateString("en-US", { dateStyle: "medium" })
                          : "-"}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={cn(
                            "rounded-full px-2 py-0.5 text-xs font-medium",
                            user.isBlocked
                              ? "bg-red-100 text-red-800"
                              : "bg-green-100 text-green-800",
                          )}
                        >
                          {user.isBlocked ? "Blocked" : "Active"}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {user.role === "admin" ? (
                          <span className="text-muted-foreground">-</span>
                        ) : user.isBlocked ? (
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={busy}
                            onClick={() => void setBlocked(user, false)}
                          >
                            {busy ? "Saving..." : "Unblock"}
                          </Button>
                        ) : confirmId === user._id ? (
                          <div className="flex flex-wrap items-center gap-2">
                            <span>Block this user?</span>
                            <Button
                              variant="destructive"
                              size="sm"
                              disabled={busy}
                              onClick={() => void setBlocked(user, true)}
                            >
                              {busy ? "Blocking..." : "Yes, block"}
                            </Button>
                            <Button variant="ghost" size="sm" onClick={() => setConfirmId(null)}>
                              Cancel
                            </Button>
                          </div>
                        ) : (
                          <Button variant="outline" size="sm" onClick={() => setConfirmId(user._id)}>
                            Block
                          </Button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {users && totalPages > 1 && (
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