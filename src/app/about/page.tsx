import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata = {
  title: "About | WedPlan",
  description: "WedPlan connects couples with trusted wedding vendors.",
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-3xl font-semibold">About WedPlan</h1>
      <p className="mt-4 text-lg text-muted-foreground">
        WedPlan is a marketplace where couples find and book trusted wedding vendors, and where
        vendors reach new customers.
      </p>

      <div className="mt-8 grid gap-6 sm:grid-cols-2">
        <section className="rounded-xl border p-5">
          <h2 className="font-semibold">For couples</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Browse photographers, venues, florists and caterers, compare prices and send booking
            requests in a few clicks. Track every request from your dashboard.
          </p>
        </section>
        <section className="rounded-xl border p-5">
          <h2 className="font-semibold">For vendors</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            List your services, manage booking requests and upgrade to Premium to publish more
            services at once.
          </p>
        </section>
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/services" className={cn(buttonVariants())}>
          Browse services
        </Link>
        <Link href="/sign-up" className={cn(buttonVariants({ variant: "outline" }))}>
          Join WedPlan
        </Link>
      </div>
    </div>
  );
}