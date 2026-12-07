"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { navByRole, type DashboardRole } from "@/components/dashboard/nav-config";

export function DashboardShell({
  role,
  userName,
  children,
}: {
  role: DashboardRole;
  userName: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const links = navByRole[role];

  // The most specific matching link is the active one.
  const activeHref = links
    .filter((l) => pathname === l.href || pathname.startsWith(`${l.href}/`))
    .sort((a, b) => b.href.length - a.href.length)[0]?.href;

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-6 md:flex-row">
      <aside className="md:w-56 md:shrink-0">
        <div className="mb-3 hidden md:block">
          <p className="text-xs uppercase tracking-wide text-muted-foreground">{role} dashboard</p>
          <p className="truncate font-semibold">{userName}</p>
        </div>
        <nav className="flex gap-1 overflow-x-auto md:flex-col">
          {links.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex shrink-0 items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors",
                href === activeHref
                  ? "bg-rose-100 font-medium text-rose-900"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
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