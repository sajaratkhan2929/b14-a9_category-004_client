import { Suspense } from "react";
import { ServicesBrowser } from "@/components/services/services-browser";

export const metadata = {
  title: "Browse Wedding Services | WedPlan",
  description: "Search and filter wedding services from trusted vendors.",
};

export default function ServicesPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-semibold">Browse wedding services</h1>
      <p className="mt-2 text-muted-foreground">
        Find photographers, venues, florists, caterers and more.
      </p>
      <div className="mt-8">
        <Suspense fallback={<div className="h-40 animate-pulse rounded-xl bg-muted" />}>
          <ServicesBrowser />
        </Suspense>
      </div>
    </div>
  );
}