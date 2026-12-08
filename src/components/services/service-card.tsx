import Image from "next/image";
import Link from "next/link";
import { ArrowRight, MapPin, Sparkles } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { formatPrice } from "@/lib/format";
import type { Service } from "@/lib/types";
import { cn } from "@/lib/utils";

export function ServiceCard({ service }: { service: Service }) {
  const vendorName = service.vendor?.businessName || service.vendor?.name || "WedPlan vendor";
  const isPremium = service.vendor?.subscriptionPlan === "premium";

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border bg-card shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg">
      <div className="relative aspect-[4/3] bg-muted">
        {service.images[0] && (
          <Image
            src={service.images[0]}
            alt={service.serviceName}
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition duration-500 group-hover:scale-105"
          />
        )}

        <div className="absolute left-3 top-3 flex flex-wrap gap-2">
          <span className="rounded-full bg-white/95 px-2.5 py-1 text-xs font-medium text-rose-900 shadow-sm">
            {service.category}
          </span>
          {isPremium && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-800 shadow-sm">
              <Sparkles className="size-3" />
              Featured Partner
            </span>
          )}
        </div>

        <span className="absolute bottom-3 right-3 rounded-lg bg-rose-950/85 px-2.5 py-1 text-sm font-semibold text-rose-50 backdrop-blur">
          {formatPrice(service.price)}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-5">
        <h3 className="line-clamp-1 text-lg font-semibold text-rose-950">{service.serviceName}</h3>
        <p className="flex items-center gap-1 text-sm text-muted-foreground">
          <MapPin className="size-3.5 text-rose-700" /> {service.location}
        </p>
        <p className="line-clamp-2 text-sm text-muted-foreground">{service.description}</p>

        <div className="mt-2 flex items-center gap-2.5 border-t pt-3">
          {service.vendor?.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={service.vendor.image}
              alt={vendorName}
              className="size-8 rounded-full border object-cover"
            />
          ) : (
            <span className="flex size-8 items-center justify-center rounded-full bg-rose-100 text-xs font-semibold text-rose-800">
              {vendorName.charAt(0).toUpperCase()}
            </span>
          )}
          <span className="min-w-0 text-xs">
            <span className="block truncate font-medium">{vendorName}</span>
            <span className="block text-muted-foreground">
              {isPremium ? "Premium vendor" : "Vendor"}
            </span>
          </span>
        </div>

        <Link
          href={`/services/${service._id}`}
          className={cn(buttonVariants(), "mt-3 w-full justify-center")}
        >
          View details
          <ArrowRight className="size-4" />
        </Link>
      </div>
    </article>
  );
}