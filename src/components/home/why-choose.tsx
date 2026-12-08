import Link from "next/link";
import { BadgeCheck, CalendarCheck, Crown, Search, ShieldCheck } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { FadeIn } from "@/components/motion-fade-in";
import { cn } from "@/lib/utils";

const reasons = [
  { icon: Search, title: "Everything in one place", text: "Browse photographers, venues, florists and caterers without endless tabs." },
  { icon: BadgeCheck, title: "Reviewed vendors", text: "Every service is checked and approved by our team before it goes live." },
  { icon: CalendarCheck, title: "Simple booking requests", text: "Send your date and details, then track the status from your dashboard." },
  { icon: ShieldCheck, title: "Secure and transparent", text: "Protected accounts and safe payments for vendor subscriptions." },
];

const premiumSteps = [
  { title: "Create your vendor account", text: "Sign up free and add up to 3 active services." },
  { title: "Get approved and booked", text: "Once an admin approves your service, couples can send you requests." },
  { title: "Upgrade when you grow", text: "Go Premium for unlimited active services and a Premium vendor badge." },
];

export function WhyChoose() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-16">
      <FadeIn>
        <p className="text-xs font-semibold uppercase tracking-widest text-rose-800">
          The WedPlan promise
        </p>
        <h2 className="mt-2 text-3xl font-semibold">Why choose WedPlan?</h2>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          Designed for modern couples and ambitious wedding vendors alike. WedPlan replaces scattered
          spreadsheets with approved listings and simple booking workflows.
        </p>
      </FadeIn>

      <div className="mt-10 grid gap-8 lg:grid-cols-2">
        <div className="grid gap-4 sm:grid-cols-2">
          {reasons.map(({ icon: Icon, title, text }, index) => (
            <FadeIn key={title} delay={index * 0.06}>
              <div className="h-full rounded-xl border bg-card p-5">
                <Icon className="size-6 text-rose-800" />
                <h3 className="mt-3 font-semibold">{title}</h3>
                <p className="mt-1.5 text-sm text-muted-foreground">{text}</p>
              </div>
            </FadeIn>
          ))}
        </div>

        <FadeIn delay={0.1}>
          <div className="h-full rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50 to-rose-50 p-6 md:p-8">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-800">
              <Crown className="size-3.5" />
              For wedding businesses
            </span>
            <h3 className="mt-4 text-2xl font-semibold">Grow your studio with WedPlan Premium</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Start free with up to 3 active services, or unlock unlimited listings and a Premium
              vendor badge, paid securely through Stripe Checkout.
            </p>

            <ol className="mt-6 space-y-4">
              {premiumSteps.map((step, index) => (
                <li key={step.title} className="flex gap-3">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-rose-800 text-xs font-semibold text-rose-50">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <p className="text-sm font-semibold">{step.title}</p>
                    <p className="text-sm text-muted-foreground">{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>

            <Link href="/sign-up" className={cn(buttonVariants(), "mt-7")}>
              Become a vendor
            </Link>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}