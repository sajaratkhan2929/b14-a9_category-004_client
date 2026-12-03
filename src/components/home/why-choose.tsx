import { BadgeCheck, CalendarCheck, Search, ShieldCheck } from "lucide-react";
import { FadeIn } from "@/components/motion-fade-in";

const reasons = [
  { icon: Search, title: "Everything in one place", text: "Browse photographers, venues, florists and caterers without endless tabs." },
  { icon: BadgeCheck, title: "Reviewed vendors", text: "Every service is checked and approved by our team before it goes live." },
  { icon: CalendarCheck, title: "Simple booking requests", text: "Send your date and details, then track the status from your dashboard." },
  { icon: ShieldCheck, title: "Secure and transparent", text: "Protected accounts and safe payments for vendor subscriptions." },
];

export function WhyChoose() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-16">
      <FadeIn>
        <h2 className="text-center text-3xl font-semibold">Why choose WedPlan?</h2>
      </FadeIn>
      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {reasons.map(({ icon: Icon, title, text }, index) => (
          <FadeIn key={title} delay={index * 0.08}>
            <div className="h-full rounded-xl border bg-card p-6">
              <Icon className="size-8 text-rose-700" />
              <h3 className="mt-4 font-semibold">{title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{text}</p>
            </div>
          </FadeIn>
        ))}
      </div>
    </section>
  );
}