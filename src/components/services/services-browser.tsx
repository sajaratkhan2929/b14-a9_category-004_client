"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ServiceCard } from "@/components/services/service-card";
import { API_URL } from "@/lib/config";
import { SERVICE_CATEGORIES, type Service } from "@/lib/types";

type Sort = "newest" | "price_asc" | "price_desc";

interface ListResponse {
  data: Service[];
  total: number;
  page: number;
  totalPages: number;
}

const PAGE_SIZE = 9;

const selectClass =
  "h-9 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring";

export function ServicesBrowser() {
  const router = useRouter();
  const params = useSearchParams();

  const initialCategory = params.get("category") ?? "";
  const initialSort = params.get("sort");

  const [searchInput, setSearchInput] = useState(params.get("search") ?? "");
  const [search, setSearch] = useState(params.get("search") ?? "");
  const [category, setCategory] = useState(
    (SERVICE_CATEGORIES as readonly string[]).includes(initialCategory) ? initialCategory : "",
  );
  const [location, setLocation] = useState(params.get("location") ?? "");
  const [sort, setSort] = useState<Sort>(
    initialSort === "price_asc" || initialSort === "price_desc" ? initialSort : "newest",
  );
  const [page, setPage] = useState(1);

  const [locations, setLocations] = useState<string[]>([]);
  const [result, setResult] = useState<ListResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  // Wait until the person stops typing before searching.
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  // Keep the URL in sync so filtered pages can be shared and refreshed.
  useEffect(() => {
    const query = new URLSearchParams();
    if (search) query.set("search", search);
    if (category) query.set("category", category);
    if (location) query.set("location", location);
    if (sort !== "newest") query.set("sort", sort);
    const qs = query.toString();
    router.replace(qs ? `/services?${qs}` : "/services", { scroll: false });
  }, [search, category, location, sort, router]);

  // Location options for the dropdown.
  useEffect(() => {
    fetch(`${API_URL}/api/services/locations`)
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((body: { data: string[] }) => setLocations(body.data))
      .catch(() => setLocations([]));
  }, []);

  // Load services whenever a filter changes.
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setFailed(false);

    const query = new URLSearchParams({ sort, page: String(page), limit: String(PAGE_SIZE) });
    if (search) query.set("search", search);
    if (category) query.set("category", category);
    if (location) query.set("location", location);

    fetch(`${API_URL}/api/services?${query.toString()}`, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error("Request failed");
        return res.json() as Promise<ListResponse>;
      })
      .then((body) => {
        setResult(body);
        setLoading(false);
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") return;
        setFailed(true);
        setLoading(false);
      });

    return () => controller.abort();
  }, [search, category, location, sort, page, retryCount]);

  const hasFilters = Boolean(search || category || location || sort !== "newest");

  function clearFilters() {
    setSearchInput("");
    setSearch("");
    setCategory("");
    setLocation("");
    setSort("newest");
    setPage(1);
  }

  return (
    <div>
      <div className="grid gap-3 rounded-xl border bg-card p-4 md:grid-cols-4">
        <div className="relative md:col-span-4 lg:col-span-1">
          <Search className="absolute left-3 top-2.5 size-4 text-muted-foreground" />
          <Input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by service name"
            className="pl-9"
            aria-label="Search services by name"
          />
        </div>
        <select
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            setPage(1);
          }}
          className={selectClass}
          aria-label="Filter by category"
        >
          <option value="">All categories</option>
          {SERVICE_CATEGORIES.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
        <select
          value={location}
          onChange={(e) => {
            setLocation(e.target.value);
            setPage(1);
          }}
          className={selectClass}
          aria-label="Filter by location"
        >
          <option value="">All locations</option>
          {locations.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
        <select
          value={sort}
          onChange={(e) => {
            setSort(e.target.value as Sort);
            setPage(1);
          }}
          className={selectClass}
          aria-label="Sort services"
        >
          <option value="newest">Newest first</option>
          <option value="price_asc">Price: low to high</option>
          <option value="price_desc">Price: high to low</option>
        </select>
      </div>

      <div className="mt-4 flex items-center justify-between text-sm text-muted-foreground">
        <span>
          {loading || !result
            ? "Loading services..."
            : `${result.total} service${result.total === 1 ? "" : "s"} found`}
        </span>
        {hasFilters && (
          <Button variant="ghost" size="sm" onClick={clearFilters}>
            Clear filters
          </Button>
        )}
      </div>

      <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {loading ? (
          Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-80 animate-pulse rounded-xl bg-muted" />
          ))
        ) : failed ? (
          <div className="col-span-full rounded-xl border p-10 text-center">
            <p className="font-medium">Could not load services</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Please check your connection and try again.
            </p>
            <Button className="mt-4" onClick={() => setRetryCount((count) => count + 1)}>
              Retry
            </Button>
          </div>
        ) : result && result.data.length === 0 ? (
          <div className="col-span-full rounded-xl border p-10 text-center">
            <p className="font-medium">No services match your search</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Try a different name, category or location.
            </p>
            {hasFilters && (
              <Button className="mt-4" variant="outline" onClick={clearFilters}>
                Clear filters
              </Button>
            )}
          </div>
        ) : (
          result?.data.map((service) => <ServiceCard key={service._id} service={service} />)
        )}
      </div>

      {result && result.totalPages > 1 && !loading && (
        <div className="mt-8 flex items-center justify-center gap-4">
          <Button variant="outline" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
            Previous
          </Button>
          <span className="text-sm text-muted-foreground">
            Page {result.page} of {result.totalPages}
          </span>
          <Button
            variant="outline"
            disabled={page >= result.totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}