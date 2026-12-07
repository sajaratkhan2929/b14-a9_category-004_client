"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ServiceForm } from "@/components/dashboard/service-form";
import { apiFetch } from "@/lib/api";
import type { VendorService } from "@/lib/types";

export function EditServiceLoader({ id }: { id: string }) {
  const [service, setService] = useState<VendorService | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "missing" | "error">("loading");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const body = (await apiFetch("/api/vendor/services")) as { data: VendorService[] };
        if (cancelled) return;
        const found = body.data.find((s) => s._id === id) ?? null;
        setService(found);
        setState(found ? "ready" : "missing");
      } catch {
        if (!cancelled) setState("error");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (state === "loading") return <div className="h-64 animate-pulse rounded-xl bg-muted" />;

  if (state !== "ready" || !service) {
    return (
      <div className="rounded-xl border p-10 text-center">
        <p className="font-medium">
          {state === "missing" ? "Service not found" : "Could not load this service"}
        </p>
        <Link href="/dashboard/vendor/services" className="mt-3 inline-block text-sm underline">
          Back to my services
        </Link>
      </div>
    );
  }

  return <ServiceForm service={service} />;
}