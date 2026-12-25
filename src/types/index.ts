export type Role = "customer" | "vendor" | "admin";
export type SubscriptionPlan = "free" | "premium";
export type MenuStatus = "pending" | "approved" | "rejected" | "inactive";
export type OrderStatus = "pending" | "accepted" | "rejected" | "cancelled";

export interface User {
  _id: string;
  id?: string;
  name: string;
  email: string;
  image: string | null;
  role: Role;
  isBlocked?: boolean;
  businessName?: string | null;
  location?: string | null;
  description?: string | null;
  phone?: string | null;
  restaurantLogo?: string | null;
  coverImage?: string | null;
  subscriptionPlan?: SubscriptionPlan;
  isPremium?: boolean;
  subscriptionExpiresAt?: string | null;
  createdAt?: string;
}

export interface VendorBrief {
  _id: string;
  name?: string;
  businessName?: string | null;
  image?: string | null;
  email?: string;
}

export interface MenuItem {
  _id: string;
  vendorId: string;
  itemName: string;
  category: string;
  description: string;
  price: number;
  location: string;
  images: string[];
  status: MenuStatus;
  createdAt: string;
  vendorName?: string;
  vendorImage?: string | null;
  vendorLocation?: string | null;
  isPremium?: boolean;
}

export interface MenuListResponse {
  items: MenuItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface StatusHistoryEntry {
  status: OrderStatus;
  at: string;
}

export interface Order {
  _id: string;
  itemId: string;
  vendorId: string;
  customerId: string;
  deliveryDate: string;
  deliveryAddress: string;
  message: string;
  quantity?: number;
  unitPrice?: number;
  subtotal?: number;
  status: OrderStatus;
  statusHistory?: StatusHistoryEntry[];
  createdAt: string;
  updatedAt?: string;
  item?: { _id: string; itemName: string; images: string[]; price: number; category: string } | null;
  customer?: VendorBrief;
  vendor?: VendorBrief;
}

export interface Transaction {
  _id: string;
  vendorId: string;
  plan: string;
  amount: number;
  currency: string;
  stripeSessionId: string | null;
  stripeSubscriptionId: string | null;
  status: string;
  createdAt: string;
  vendor?: VendorBrief | null;
}

export function dashboardForRole(role: Role | string): string {
  switch (role) {
    case "vendor": return "/dashboard/vendor";
    case "admin": return "/dashboard/admin";
    default: return "/dashboard/customer";
  }
}
