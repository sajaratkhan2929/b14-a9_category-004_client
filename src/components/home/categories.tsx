import Link from "next/link";
import { Building2, Camera, Flower2, Shirt, Sparkles, UtensilsCrossed } from "lucide-react";
import { FadeIn } from "@/components/motion-fade-in";
import type { ServiceCategory } from "@/lib/types";

const categories: { name: ServiceCategory; icon: React.ElementType }[] = [
  { name: "Photography & Videography", icon: Camera },
  { name: "Wedding Venues", icon: Building2 },
  { name: "Decoration & Florist", icon: Flower2 },
  { name: "Catering Services", icon: UtensilsCrossed },
  { name: "Makeup & Styling", icon: Sparkles },
  { name: "Wedding Fashion", icon: Shirt },
];

export function Categories() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-16">
      <FadeIn>
        <h2 className="text-center text-3xl font-semibold">Explore by category</h2>
        <p className="mt-2 text-center text-muted-foreground">
          Everything you need for your big day, in one place.
        </p>
      </FadeIn>
      <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-3">
        {categories.map(({ name, icon: Icon }, index) => (
          <FadeIn key={name} delay={index * 0.05}>
            <Link
              href={`/services?category=${encodeURIComponent(name)}`}
              className="flex h-full flex-col items-center gap-3 rounded-xl border bg-card p-6 text-center transition hover:border-rose-300 hover:shadow-md"
            >
              <span className="rounded-full bg-rose-100 p-3 text-rose-700">
                <Icon className="size-6" />
              </span>
              <span className="font-medium">{name}</span>
            </Link>
          </FadeIn>
        ))}
      </div>
    </section>
  );
}