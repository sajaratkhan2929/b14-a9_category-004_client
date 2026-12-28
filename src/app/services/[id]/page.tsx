import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, MapPin, Sparkles } from "lucide-react";
import { BookingForm } from "@/components/services/booking-form";
import { ServiceGallery } from "@/components/services/service-gallery";
import { API_URL } from "@/lib/config";
import { getSession } from "@/lib/session";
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
  const session = await getSession();
  if (!session) redirect("/sign-in");
  if (session.user.isBlocked) redirect("/blocked");

  const { id } = await params;
  const service = await getService(id);
  if (!service) notFound();

  const vendorName = service.vendor?.businessName || service.vendor?.name || "Vendor";
  const isPremium = service.vendor?.subscriptionPlan === "premium";

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Link
        href="/services"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-rose-800"
      >
        <ArrowLeft className="size-4" />
        Back to services
      </Link>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          <div className="rounded-2xl border bg-card p-3 shadow-sm">
            <ServiceGallery images={service.images} name={service.serviceName} />
          </div>

          <div className="rounded-2xl border bg-card p-6 shadow-sm">
            <span className="rounded-full bg-rose-100 px-2.5 py-1 text-xs font-medium text-rose-800">
              {service.category}
            </span>
            <h1 className="mt-3 text-3xl font-semibold text-rose-950">{service.serviceName}</h1>
            <p className="mt-2 flex items-center gap-1.5 text-sm text-muted-foreground">
              <MapPin className="size-4 text-rose-700" />
              {service.location}
            </p>

            <div className="mt-5 inline-block rounded-xl bg-rose-50 px-4 py-3">
              <p className="text-xs text-muted-foreground">Starting package</p>
              <p className="font-heading text-2xl font-semibold text-rose-900">
                {formatPrice(service.price)}
              </p>
            </div>

            <div className="mt-6 border-t pt-5">
              <h2 className="text-lg font-semibold">About this service</h2>
              <p className="mt-2 whitespace-pre-line leading-relaxed text-muted-foreground">
                {service.description}
              </p>
            </div>

            <div className="mt-6 border-t pt-5">
              <h2 className="text-lg font-semibold">Vendor information</h2>
              <div className="mt-3 flex items-center gap-4 rounded-xl border bg-background p-4">
                {service.vendor?.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={service.vendor.image}
                    alt={vendorName}
                    className="size-14 rounded-full border object-cover"
                  />
                ) : (
                  <div className="flex size-14 items-center justify-center rounded-full bg-rose-100 text-lg font-semibold text-rose-800">
                    {vendorName.charAt(0).toUpperCase()}
                  </div>
                )}
                <div>
                  <p className="flex flex-wrap items-center gap-2 font-semibold">
                    {vendorName}
                    {isPremium && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800">
                        <Sparkles className="size-3" />
                        Premium
                      </span>
                    )}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {isPremium ? "Premium wedding vendor" : "Wedding vendor"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <aside className="h-fit rounded-2xl border bg-card p-6 shadow-sm lg:sticky lg:top-24">
          <h2 className="text-lg font-semibold">Request a booking</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Reserve this vendor for your wedding date and share your celebration details.
          </p>
          <div className="mt-5">
            <BookingForm serviceId={service._id} />
          </div>
        </aside>
      </div>
    </div>
  );
}