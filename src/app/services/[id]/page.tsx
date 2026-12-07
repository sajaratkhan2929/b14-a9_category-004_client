import Link from "next/link";
import { notFound } from "next/navigation";
import { BookingForm } from "@/components/services/booking-form";
import { ServiceGallery } from "@/components/services/service-gallery";
import { API_URL } from "@/lib/config";
import { formatPrice } from "@/lib/format";
import type { ServiceDetail } from "@/lib/types";

async function getService(id: string): Promise<ServiceDetail | null> {
  const res = await fetch(`${API_URL}/api/services/${id}`, { cache: "no-store" });
  if (res.status === 404 || res.status === 400) return null;
  if (!res.ok) throw new Error("Could not load this service");
  const body = (await res.json()) as { data: ServiceDetail };
  return body.data;
}

export default async function ServiceDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const service = await getService(id);
  if (!service) notFound();

  const vendorName = service.vendor?.businessName || service.vendor?.name || "Vendor";

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Link href="/services" className="text-sm text-muted-foreground hover:underline">
        &larr; Back to services
      </Link>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_380px]">
        <div>
          <ServiceGallery images={service.images} name={service.serviceName} />

          <div className="mt-6">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-3xl font-semibold">{service.serviceName}</h1>
              <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium">
                {service.category}
              </span>
            </div>
            <p className="mt-2 text-muted-foreground">{service.location}</p>
            <p className="mt-4 text-2xl font-semibold">{formatPrice(service.price)}</p>
            <p className="mt-6 whitespace-pre-line leading-relaxed">{service.description}</p>
          </div>

          <div className="mt-8 flex items-center gap-4 rounded-xl border p-4">
            {service.vendor?.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={service.vendor.image}
                alt={vendorName}
                className="size-14 rounded-full object-cover"
              />
            ) : (
              <div className="flex size-14 items-center justify-center rounded-full bg-muted text-lg font-semibold">
                {vendorName.charAt(0).toUpperCase()}
              </div>
            )}
            <div>
              <p className="text-sm text-muted-foreground">Offered by</p>
              <p className="font-medium">{vendorName}</p>
              {service.vendor?.subscriptionPlan === "premium" && (
                <span className="mt-1 inline-block rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800">
                  Premium vendor
                </span>
              )}
            </div>
          </div>
        </div>

        <aside className="h-fit rounded-xl border bg-card p-5 lg:sticky lg:top-6">
          <h2 className="text-lg font-semibold">Request a booking</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            The vendor will review your request and accept or decline it.
          </p>
          <div className="mt-4">
            <BookingForm serviceId={service._id} />
          </div>
        </aside>
      </div>
    </div>
  );
}