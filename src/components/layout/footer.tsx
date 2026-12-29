import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { SERVICE_CATEGORIES } from "@/lib/types";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/services", label: "Browse Services" },
  { href: "/about", label: "About" },
  { href: "/sign-in", label: "Sign in" },
  { href: "/sign-up", label: "Create account" },
];

const socialLinks = [
  { href: "https://www.facebook.com/", label: "Facebook" },
  { href: "https://www.instagram.com/", label: "Instagram" },
  { href: "https://www.linkedin.com/", label: "LinkedIn" },
];

export function Footer() {
  return (
    <footer className="mt-16 border-t bg-rose-50/40">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Logo />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">
            Curating extraordinary wedding venues, photographers, florists, caterers and stylists
            so couples can plan unforgettable celebrations with confidence.
          </p>
        </div>

        <div>
          <h3 className="font-sans text-xs font-semibold uppercase tracking-widest text-foreground">
            Navigation
          </h3>
          <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="hover:text-rose-800">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="font-sans text-xs font-semibold uppercase tracking-widest text-foreground">
            Contact
          </h3>
          <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
            <li>
              <a href="mailto:hello@wedplan.example" className="hover:text-rose-800">
                hello@wedplan.example
              </a>
            </li>
            <li>
              <a href="tel:+880000000000" className="hover:text-rose-800">
                +880 0000-000000
              </a>
            </li>
            <li className="text-xs">Demo contact details</li>
          </ul>
        </div>

        <div>
          <h3 className="font-sans text-xs font-semibold uppercase tracking-widest text-foreground">
            Follow WedPlan
          </h3>
          <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
            {socialLinks.map((link) => (
              <li key={link.label}>
                <a
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-rose-800"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-muted-foreground">
            Demo links to social platforms
          </p>
        </div>

        <div className="sm:col-span-2 lg:col-span-4">
          <h3 className="font-sans text-xs font-semibold uppercase tracking-widest text-foreground">
            Categories
          </h3>
          <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
            {SERVICE_CATEGORIES.map((name) => (
              <li key={name}>
                <Link href={`/services?category=${encodeURIComponent(name)}`} className="hover:text-rose-800">
                  {name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-muted-foreground sm:flex-row">
          <p>&copy; {new Date().getFullYear()} WedPlan. All rights reserved.</p>
          <p>Crafted for couples and verified wedding artisans.</p>
        </div>
      </div>
    </footer>
  );
}
