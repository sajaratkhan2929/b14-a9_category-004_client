import {
  CalendarCheck,
  CreditCard,
  Inbox,
  LayoutDashboard,
  PlusCircle,
  Receipt,
  Store,
  UserCog,
  Users,
  type LucideIcon,
} from "lucide-react";

export type DashboardRole = "vendor" | "customer" | "admin";

export interface NavLink {
  href: string;
  label: string;
  icon: LucideIcon;
}

export const navByRole: Record<DashboardRole, NavLink[]> = {
  vendor: [
    { href: "/dashboard/vendor", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/vendor/services", label: "My Services", icon: Store },
    { href: "/dashboard/vendor/services/new", label: "Add Service", icon: PlusCircle },
    { href: "/dashboard/vendor/bookings", label: "Booking Requests", icon: Inbox },
    { href: "/dashboard/vendor/subscription", label: "Subscription", icon: CreditCard },
    { href: "/dashboard/vendor/profile", label: "Profile Settings", icon: UserCog },
  ],
  customer: [
    { href: "/dashboard/customer", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/customer/bookings", label: "My Bookings", icon: CalendarCheck },
    { href: "/dashboard/customer/profile", label: "Profile Settings", icon: UserCog },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/admin/users", label: "Manage Users", icon: Users },
    { href: "/dashboard/admin/services", label: "Manage Services", icon: Store },
    { href: "/dashboard/admin/transactions", label: "Transactions", icon: Receipt },
    { href: "/dashboard/admin/profile", label: "Profile Settings", icon: UserCog },
  ],
};