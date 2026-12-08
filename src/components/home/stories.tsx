import { Quote } from "lucide-react";
import { FadeIn } from "@/components/motion-fade-in";

// Sample text. Replace with real feedback from your users before submission.
const stories = [
  {
    quote:
      "WedPlan helped us find our dream garden venue and a photographer in a single weekend. Tracking every request in one place removed all the stress.",
    name: "Sophia & Liam",
    meta: "Married October 2026",
  },
  {
    quote:
      "Filtering vendors by location and comparing prices openly saved us weeks of back and forth emails. Every vendor we booked was responsive.",
    name: "Amara & Daniel",
    meta: "Married May 2026",
  },
  {
    quote:
      "From bridal styling to catering, we found approved vendors who understood our vision from day one.",
    name: "Clara & Ethan",
    meta: "Married August 2026",
  },
];

export function Stories() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-16">
      <FadeIn className="text-center">
        <p className="text-xs font-semibold uppercase tracking-widest text-rose-800">Love notes</p>
        <h2 className="mt-2 text-3xl font-semibold">Stories from happy couples</h2>
      </FadeIn>

      <div className="mt-10 grid gap-6 md:grid-cols-3">
        {stories.map((story, index) => (
          <FadeIn key={story.name} delay={index * 0.08}>
            <figure className="flex h-full flex-col rounded-xl border bg-card p-6">
              <Quote className="size-6 text-rose-300" />
              <blockquote className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">
                {story.quote}
              </blockquote>
              <figcaption className="mt-5 border-t pt-4">
                <p className="font-heading font-semibold">{story.name}</p>
                <p className="text-xs text-muted-foreground">{story.meta}</p>
              </figcaption>
            </figure>
          </FadeIn>
        ))}
      </div>
    </section>
  );
}