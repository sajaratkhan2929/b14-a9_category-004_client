"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { navByRole, type DashboardRole } from "@/components/dashboard/nav-config";

const portalTitle: Record<DashboardRole, string> = {
  customer: "Customer Portal",
  vendor: "Vendor Portal",
  admin: "Admin Console",
};

export function DashboardShell({
  role,
  userName,
  plan,
  children,
}: {
  role: DashboardRole;
  userName: string;
  plan?: "free" | "premium";
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const links = navByRole[role];

  // The most specific matching link is the active one.
  const activeHref = links
    .filter((l) => pathname === l.href || pathname.startsWith(`${l.href}/`))
    .sort((a, b) => b.href.length - a.href.length)[0]?.href;

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 md:flex-row">
      <aside className="md:w-60 md:shrink-0">
        <div className="mb-3 hidden rounded-2xl border bg-card p-4 shadow-sm md:block">
          <p className="text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            Workspace
          </p>
          <div className="mt-1 flex items-center justify-between gap-2">
            <p className="font-heading text-lg font-semibold">{portalTitle[role]}</p>
            {plan && (
              <span
                className={cn(
                  "rounded-full px-2 py-0.5 text-xs font-medium",
                  plan === "premium" ? "bg-amber-100 text-amber-800" : "bg-rose-100 text-rose-800",
                )}
              >
                {plan === "premium" ? "Premium" : "Free"}
              </span>
            )}
          </div>
          <p className="mt-0.5 truncate text-xs text-muted-foreground">{userName}</p>
        </div>

        <nav className="flex gap-1 overflow-x-auto rounded-2xl border bg-card p-2 shadow-sm md:flex-col">
          {links.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm transition-colors",
                href === activeHref
                  ? "bg-primary font-medium text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:bg-rose-50 hover:text-rose-900",
              )}
            >
              <Icon className="size-4" />
              {label}
            </Link>
          ))}
        </nav>
      </aside>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}