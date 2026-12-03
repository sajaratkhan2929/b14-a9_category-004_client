import Image from "next/image";
import Link from "next/link";
import { MapPin } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { formatPrice } from "@/lib/format";
import type { Service } from "@/lib/types";
import { cn } from "@/lib/utils";

export function ServiceCard({ service }: { service: Service }) {
  const vendorName = service.vendor?.businessName || service.vendor?.name || "WedPlan vendor";
  const isPremium = service.vendor?.subscriptionPlan === "premium";

  return (
    <article className="flex flex-col overflow-hidden rounded-xl border bg-card shadow-sm transition hover:shadow-md">
      <div className="relative aspect-[4/3] bg-muted">
        {service.images[0] && (
          <Image
            src={service.images[0]}
            alt={service.serviceName}
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover"
          />
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <span className="text-xs font-medium uppercase tracking-wide text-rose-700">
          {service.category}
        </span>
        <h3 className="line-clamp-1 text-lg font-semibold">{service.serviceName}</h3>
        <p className="flex items-center gap-1 text-sm text-muted-foreground">
          <MapPin className="size-4" /> {service.location}
        </p>
        <p className="text-sm text-muted-foreground">
          by {vendorName}
          {isPremium && (
            <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800">
              Premium
            </span>
          )}
        </p>
        <div className="mt-auto flex items-center justify-between pt-2">
          <span className="text-lg font-semibold">{formatPrice(service.price)}</span>
          <Link
            href={`/services/${service._id}`}
            className={cn(buttonVariants({ size: "sm" }))}
          >
            View Details
          </Link>
        </div>
      </div>
    </article>
  );
}