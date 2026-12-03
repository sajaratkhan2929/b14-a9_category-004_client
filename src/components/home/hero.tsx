import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { FadeIn } from "@/components/motion-fade-in";
import { cn } from "@/lib/utils";

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-rose-50 via-amber-50 to-rose-100">
      <svg
        aria-hidden
        viewBox="0 0 400 400"
        className="pointer-events-none absolute -right-20 top-1/2 hidden h-[480px] -translate-y-1/2 text-rose-300/60 md:block"
        fill="none"
        stroke="currentColor"
        strokeWidth="6"
      >
        <circle cx="150" cy="200" r="110" />
        <circle cx="250" cy="200" r="110" />
        <circle cx="200" cy="80" r="14" fill="currentColor" />
      </svg>

      <div className="relative mx-auto max-w-6xl px-4 py-20 md:py-28">
        <FadeIn className="max-w-2xl">
          <p className="mb-3 text-sm font-medium uppercase tracking-widest text-rose-700">
            Wedding planning, simplified
          </p>
          <h1 className="text-4xl font-semibold leading-tight text-rose-950 md:text-6xl">
            Plan the wedding you have always dreamed of
          </h1>
          <p className="mt-4 text-lg text-rose-900/80">
            Discover trusted photographers, venues, florists, caterers and more.
            Compare services and send booking requests in a few clicks.
          </p>
          <div className="mt-8">
            <Link href="/services" className={cn(buttonVariants({ size: "lg" }))}>
              Explore Wedding Services
            </Link>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}