import Link from "next/link";
import { Search, ShieldCheck } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { FadeIn } from "@/components/motion-fade-in";
import { cn } from "@/lib/utils";

const stats = [
  { value: "6", label: "Curated categories" },
  { value: "100%", label: "Approved listings" },
  { value: "Direct", label: "Booking tracking" },
];

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-rose-950 via-rose-900 to-rose-950 text-rose-50">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-20 md:grid-cols-[1.2fr_1fr] md:py-28">
        <FadeIn>
          <span className="inline-flex items-center gap-2 rounded-full border border-amber-300/40 bg-amber-300/10 px-3 py-1 text-xs font-medium text-amber-200">
            <ShieldCheck className="size-3.5" />
            Trusted by couples and wedding artisans
          </span>

          <h1 className="mt-5 text-4xl font-semibold leading-tight md:text-6xl">
            Craft your <em className="text-amber-300">unforgettable</em> wedding celebration
          </h1>

          <p className="mt-5 max-w-xl text-lg text-rose-100/80">
            Discover approved photographers, venues, florists, caterers and stylists. Compare
            transparent pricing and send booking requests effortlessly.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/services"
              className={cn(
                buttonVariants({ size: "lg" }),
                "bg-amber-300 text-rose-950 hover:bg-amber-200",
              )}
            >
              <Search className="size-4" />
              Explore wedding services
            </Link>
            <Link
              href="/sign-up"
              className={cn(
                buttonVariants({ size: "lg", variant: "outline" }),
                "border-rose-100/30 bg-transparent text-rose-50 hover:bg-rose-50/10 hover:text-rose-50",
              )}
            >
              Join as a vendor
            </Link>
          </div>

          <dl className="mt-10 flex flex-wrap gap-8">
            {stats.map((stat) => (
              <div key={stat.label}>
                <dt className="font-heading text-2xl font-semibold text-amber-300">{stat.value}</dt>
                <dd className="text-xs uppercase tracking-wider text-rose-100/70">{stat.label}</dd>
              </div>
            ))}
          </dl>
        </FadeIn>

        <FadeIn delay={0.15} className="relative hidden md:block">
          <div className="relative mx-auto aspect-[4/5] w-full max-w-sm rounded-[2rem] border border-amber-300/30 bg-gradient-to-b from-rose-800/60 to-rose-950 p-4 shadow-2xl">
            <div className="flex h-full items-center justify-center rounded-[1.5rem] border border-rose-100/10 bg-rose-950/60">
              <svg
                aria-hidden
                viewBox="0 0 400 400"
                className="h-4/5 text-amber-300/70"
                fill="none"
                stroke="currentColor"
                strokeWidth="5"
              >
                <circle cx="150" cy="210" r="105" />
                <circle cx="250" cy="210" r="105" />
                <circle cx="200" cy="85" r="13" fill="currentColor" />
              </svg>
            </div>
            <div className="absolute -bottom-5 -left-6 flex items-center gap-3 rounded-xl bg-rose-50 px-4 py-3 text-rose-950 shadow-lg">
              <span className="rounded-full bg-rose-800 p-2 text-rose-50">
                <ShieldCheck className="size-4" />
              </span>
              <span className="text-sm">
                <span className="block font-semibold">Verified wedding pros</span>
                <span className="block text-xs text-rose-900/70">Reviewed before going live</span>
              </span>
            </div>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}