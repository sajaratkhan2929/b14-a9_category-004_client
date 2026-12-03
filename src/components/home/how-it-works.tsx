import { FadeIn } from "@/components/motion-fade-in";

const steps = [
  { title: "Discover", text: "Search and filter services by category, location and price." },
  { title: "Request", text: "Pick a service and send a booking request with your event details." },
  { title: "Celebrate", text: "The vendor accepts, and you track everything from your dashboard." },
];

export function HowItWorks() {
  return (
    <section className="bg-rose-950 text-rose-50">
      <div className="mx-auto max-w-6xl px-4 py-16">
        <FadeIn>
          <h2 className="text-center text-3xl font-semibold">How WedPlan works</h2>
        </FadeIn>
        <div className="mt-10 grid gap-8 md:grid-cols-3">
          {steps.map((step, index) => (
            <FadeIn key={step.title} delay={index * 0.1}>
              <div className="text-center">
                <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-amber-200 text-lg font-semibold text-rose-950">
                  {index + 1}
                </div>
                <h3 className="mt-4 text-xl font-semibold">{step.title}</h3>
                <p className="mt-2 text-rose-100/80">{step.text}</p>
              </div>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}