import { Suspense } from "react";
import { Sparkles } from "lucide-react";
import { ServicesBrowser } from "@/components/services/services-browser";

export const metadata = {
  title: "Browse Wedding Services | WedPlan",
  description: "Search and filter wedding services from trusted vendors.",
};

export default function ServicesPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-100 px-3 py-1 text-xs font-medium text-rose-800">
        <Sparkles className="size-3.5" />
        Curated wedding marketplace
      </span>
      <h1 className="mt-4 text-4xl font-semibold text-rose-950">Browse wedding services</h1>
      <p className="mt-2 max-w-2xl text-muted-foreground">
        Search approved photographers, venues, florists, caterers and stylists, then send a booking
        request in a few clicks.
      </p>
      <div className="mt-8">
        <Suspense fallback={<div className="h-40 animate-pulse rounded-xl bg-muted" />}>
          <ServicesBrowser />
        </Suspense>
      </div>
    </div>
  );
}