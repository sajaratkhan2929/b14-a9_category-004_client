export const SERVICE_CATEGORIES = [
  "Photography & Videography",
  "Wedding Venues",
  "Decoration & Florist",
  "Catering Services",
  "Makeup & Styling",
  "Wedding Fashion",
] as const;

export type ServiceCategory = (typeof SERVICE_CATEGORIES)[number];

export interface Service {
  _id: string;
  serviceName: string;
  category: ServiceCategory;
  description: string;
  price: number;
  location: string;
  images: string[];
  vendor?: {
    _id: string;
    name?: string;
    businessName?: string;
    image?: string | null;
    subscriptionPlan?: "free" | "premium";
  };
}

export type ServiceStatus = "pending" | "approved" | "rejected";

export interface VendorService {
  _id: string;
  serviceName: string;
  category: ServiceCategory;
  description: string;
  price: number;
  location: string;
  images: string[];
  status: ServiceStatus;
  isActive: boolean;
  createdAt: string;
}
export interface AdminService extends VendorService {
  vendor?: {
    _id?: string;
    name?: string;
    email?: string;
    businessName?: string;
  };
}
export interface ServiceDetail {
  _id: string;
  serviceName: string;
  category: ServiceCategory;
  description: string;
  price: number;
  location: string;
  images: string[];
  createdAt: string;
  vendor?: {
    _id?: string;
    name?: string;
    businessName?: string;
    image?: string;
    subscriptionPlan?: string;
  };
}

export type BookingStatus = "pending" | "accepted" | "rejected" | "cancelled";

export interface CustomerBooking {
  _id: string;
  eventDate: string;
  eventLocation: string;
  message?: string;
  status: BookingStatus;
  createdAt: string;
  service?: {
    _id?: string;
    serviceName?: string;
    category?: string;
    price?: number;
    location?: string;
    image?: string;
  };
  vendor?: {
    _id?: string;
    name?: string;
    businessName?: string;
    image?: string;
  };
}
export interface VendorBooking {
  _id: string;
  eventDate: string;
  eventLocation: string;
  message?: string;
  status: BookingStatus;
  createdAt: string;
  customer?: {
    _id?: string;
    name?: string;
    email?: string;
    image?: string;
  };
  service?: {
    _id?: string;
    serviceName?: string;
    category?: string;
    price?: number;
    image?: string;
  };
}
export interface AdminUser {
  _id: string;
  name?: string;
  email: string;
  image?: string;
  role: "admin" | "vendor" | "customer";
  isBlocked?: boolean;
  businessName?: string;
  subscriptionPlan?: string;
  subscriptionExpiresAt?: string | null;
  createdAt?: string;
}

export interface AdminTransaction {
  _id: string;
  plan: string;
  amount: number;
  currency: string;
  status: "pending" | "paid" | "failed" | "expired";
  createdAt: string;
  vendor?: {
    _id?: string;
    name?: string;
    email?: string;
    businessName?: string;
  };
}

export interface AdminStats {
  totalUsers: number;
  totalVendors: number;
  totalCustomers: number;
  totalServices: number;
  pendingServices: number;
  totalTransactions: number;
}