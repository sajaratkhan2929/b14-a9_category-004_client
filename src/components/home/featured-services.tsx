"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FadeIn } from "@/components/motion-fade-in";
import { ServiceCard } from "@/components/services/service-card";
import { API_URL } from "@/lib/config";
import type { Service } from "@/lib/types";

export function FeaturedServices() {
  const [services, setServices] = useState<Service[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch(`${API_URL}/api/services?limit=6&sort=newest`)
      .then((res) => {
        if (!res.ok) throw new Error("Request failed");
        return res.json();
      })
      .then((body) => {
        if (!cancelled) setServices(body.data as Service[]);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section className="bg-rose-50/60">
      <div className="mx-auto max-w-6xl px-4 py-16">
                <FadeIn className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-rose-800">
              Curated showcase
            </p>
            <h2 className="mt-2 text-3xl font-semibold">Featured wedding services</h2>
            <p className="mt-2 max-w-xl text-muted-foreground">
              Explore approved, active wedding experiences hand-picked from our creative partners.
            </p>
          </div>
          <Link
            href="/services"
            className="hidden shrink-0 rounded-md border bg-card px-4 py-2 text-sm font-medium hover:bg-rose-50 md:block"
          >
            View all services &rarr;
          </Link>
        </FadeIn>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {failed ? (
            <p className="col-span-full text-center text-muted-foreground">
              Could not load services right now. Please try again later.
            </p>
          ) : services === null ? (
            Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-80 animate-pulse rounded-xl bg-muted" />
            ))
          ) : services.length === 0 ? (
            <p className="col-span-full text-center text-muted-foreground">
              No services are published yet. Please check back soon.
            </p>
          ) : (
            services.map((service) => <ServiceCard key={service._id} service={service} />)
          )}
        </div>
      </div>
    </section>
  );
}