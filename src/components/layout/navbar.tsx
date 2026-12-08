"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChevronDown, LayoutDashboard, LogOut, Menu, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/brand/logo";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

const dashboardByRole: Record<string, string> = {
  customer: "/dashboard/customer",
  vendor: "/dashboard/vendor",
  admin: "/dashboard/admin",
};

const links = [
  { href: "/", label: "Home" },
  { href: "/services", label: "Services" },
  { href: "/about", label: "About" },
];

export function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;

  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close menus on route change.
  useEffect(() => {
    setMenuOpen(false);
    setMobileOpen(false);
  }, [pathname]);

  // Close the avatar menu when clicking outside.
  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  async function handleSignOut() {
    await authClient.signOut();
    toast.success("Signed out");
    router.push("/");
    router.refresh();
  }

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  const dashboardHref = user ? (dashboardByRole[user.role] ?? "/") : "/";
  const initial = (user?.name || user?.email || "?").charAt(0).toUpperCase();

  return (
    <header className="sticky top-0 z-40 overflow-hidden border-b border-rose-100/10 text-rose-50">
      {/* Background photo with a dark rose overlay so the text stays readable */}
      <div
        aria-hidden
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: "url('/image.jpg')" }}
      />
      <div aria-hidden className="absolute inset-0 bg-rose-950/90 backdrop-blur-sm" />

      <nav className="relative mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link href="/" aria-label="WedPlan home">
          <Logo showTagline={false} className="[&_span]:text-rose-50 [&_svg_rect]:fill-rose-50 [&_svg_path]:fill-rose-900" />
        </Link>

        <div className="hidden items-center gap-1 text-sm md:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "rounded-full px-4 py-1.5 transition-colors",
                isActive(link.href)
                  ? "bg-amber-300 font-medium text-rose-950"
                  : "text-rose-100/80 hover:bg-rose-50/10 hover:text-rose-50",
              )}
            >
              {link.label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {isPending ? null : user ? (
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((v) => !v)}
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                className="flex items-center gap-2 rounded-full border border-rose-100/20 py-1 pl-1 pr-2.5 hover:bg-rose-50/10"
              >
                {user.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={user.image} alt="" className="size-8 rounded-full object-cover" />
                ) : (
                  <span className="flex size-8 items-center justify-center rounded-full bg-amber-300 text-sm font-semibold text-rose-950">
                    {initial}
                  </span>
                )}
                <span className="hidden max-w-[7rem] truncate text-sm sm:block">{user.name}</span>
                <ChevronDown className="size-4 opacity-70" />
              </button>

              {menuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-56 overflow-hidden rounded-xl border bg-card text-card-foreground shadow-lg"
                >
                  <div className="border-b px-4 py-3">
                    <p className="truncate text-sm font-medium">{user.name}</p>
                    <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                    <p className="mt-1 text-[0.65rem] font-semibold uppercase tracking-widest text-rose-800">
                      {user.role}
                    </p>
                  </div>
                  <Link
                    href={dashboardHref}
                    role="menuitem"
                    className="flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-rose-50"
                  >
                    <LayoutDashboard className="size-4 text-rose-700" />
                    Dashboard
                  </Link>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleSignOut}
                    className="flex w-full items-center gap-2 border-t px-4 py-2.5 text-left text-sm hover:bg-rose-50"
                  >
                    <LogOut className="size-4 text-rose-700" />
                    Sign out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Button
                variant="outline"
                size="sm"
                nativeButton={false}
                render={<Link href="/sign-in" />}
                className="border-rose-100/30 bg-transparent text-rose-50 hover:bg-rose-50/10 hover:text-rose-50"
              >
                Sign in
              </Button>
              <Button
                size="sm"
                nativeButton={false}
                render={<Link href="/sign-up" />}
                className="bg-amber-300 text-rose-950 hover:bg-amber-200"
              >
                Sign up
              </Button>
            </>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            className="rounded-md p-2 hover:bg-rose-50/10 md:hidden"
          >
            {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </nav>

      {mobileOpen && (
        <div className="relative border-t border-rose-100/10 md:hidden">
          <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-3 text-sm">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "rounded-lg px-3 py-2",
                  isActive(link.href)
                    ? "bg-amber-300 font-medium text-rose-950"
                    : "text-rose-100/80 hover:bg-rose-50/10",
                )}
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}