"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard, Pizza, PlusCircle, ShoppingBag, Crown, Settings, Menu, X,
  Users, Table2, CreditCard, PackageCheck, ArrowLeft, LogOut,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useSession, signOut } from "@/lib/auth-client";
import { useCurrentUser } from "@/hooks/use-current-user";
import { dashboardForRole, type Role } from "@/types";
import { cn } from "@/lib/utils";
import { Reveal } from "@/components/shared/reveal";
import { UserAvatar } from "@/components/shared/user-avatar";
import { useRealtimeConnection } from "@/hooks/use-realtime";

interface NavItem { href: string; label: string; icon: typeof LayoutDashboard }

const ROLE_LABEL: Record<Role, string> = {
  customer: "USER",
  vendor: "VENDOR",
  admin: "ADMIN",
};

function navFor(role: Role): NavItem[] {
  if (role === "admin") {
    return [
      { href: "/dashboard/admin", label: "Overview", icon: LayoutDashboard },
      { href: "/dashboard/admin/users", label: "Manage Users", icon: Users },
      { href: "/dashboard/admin/menu", label: "Manage Menu Items", icon: Pizza },
      { href: "/dashboard/admin/transactions", label: "Transactions", icon: CreditCard },
      { href: "/dashboard/admin/profile", label: "Profile Settings", icon: Settings },
    ];
  }
  if (role === "vendor") {
    return [
      { href: "/dashboard/vendor", label: "Overview", icon: LayoutDashboard },
      { href: "/dashboard/vendor/menu", label: "My Menu Items", icon: Pizza },
      { href: "/dashboard/vendor/menu/new", label: "Add Menu Item", icon: PlusCircle },
      { href: "/dashboard/vendor/orders", label: "Customer Orders", icon: ShoppingBag },
      { href: "/dashboard/vendor/subscription", label: "Subscription", icon: Crown },
      { href: "/dashboard/vendor/profile", label: "Profile Settings", icon: Settings },
    ];
  }
  return [
    { href: "/dashboard/customer", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/customer/orders", label: "My Orders", icon: PackageCheck },
    { href: "/dashboard/customer/profile", label: "Profile Settings", icon: Settings },
  ];
}

export function DashboardShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending: sessionPending } = useSession();
  const { user, isPending: userPending } = useCurrentUser();
  // Wait for the authoritative /users/me record as well as the session:
  // until it lands, `user` is a synthetic session user whose role may be a
  // placeholder, and redirecting on it can bounce between dashboards.
  const isPending = sessionPending || userPending;
  const [mobileOpen, setMobileOpen] = useState(false);
  useRealtimeConnection();

  const role = (user?.role ?? "customer") as Role;
  const base = dashboardForRole(role);

  useEffect(() => {
    if (isPending) return;
    if (!session?.user) {
      router.replace(`/sign-in?callbackUrl=${encodeURIComponent(pathname)}`);
      return;
    }
    if (user && !pathname.startsWith(base) && pathname.startsWith("/dashboard")) {
      router.replace(base);
    }
  }, [isPending, session, user, pathname, base, router]);

  if (isPending || !session?.user || !user) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8" aria-label="Loading dashboard">
        <Skeleton className="h-64 w-full rounded-xl" />
        <p className="mt-4 text-center text-sm text-muted-foreground">Restoring your session…</p>
      </div>
    );
  }

  if (user.isBlocked) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="text-2xl font-extrabold text-destructive">Account blocked</h1>
        <p className="mt-3 text-muted-foreground">Your PizzaHub account has been blocked by an administrator. Please contact support for help.</p>
      </div>
    );
  }

  const items = navFor(role);
  const isActive = (href: string) => pathname === href || (href !== base && pathname.startsWith(`${href}/`) && !pathname.startsWith(`${href}/new`) || (href.endsWith("/menu/new") && pathname === href));

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 border-b border-[var(--sidebar-border)] px-5 py-4">
        <UserAvatar image={user.image} name={user.name} className="h-11 w-11 text-sm" />
        <div className="min-w-0">
          <p className="truncate font-semibold">{user.name}</p>
          <p className="truncate text-xs opacity-75">{user.email}</p>
          <Badge variant="secondary" className="mt-1">{ROLE_LABEL[role]}</Badge>
        </div>
      </div>
      <nav className="flex-1 space-y-1 px-3 py-4" aria-label="Dashboard">
        {items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setMobileOpen(false)}
            className={cn(
              "flex min-h-11 items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
              isActive(item.href)
                ? "bg-[var(--sidebar-accent)] text-[var(--sidebar-accent-foreground)]"
                : "opacity-85 hover:bg-[var(--sidebar-accent)] hover:opacity-100"
            )}
          >
            <item.icon className="h-4 w-4 shrink-0" /> {item.label}
          </Link>
        ))}
      </nav>
      <div className="space-y-3 border-t border-[var(--sidebar-border)] px-5 py-4 text-sm">
        {role === "vendor" && (
          <p className="flex items-center justify-between">
            <span className="opacity-75">Plan</span>
            <Badge variant={user.isPremium || user.subscriptionPlan === "premium" ? "warning" : "outline"}>
              {(user.isPremium || user.subscriptionPlan === "premium") ? "Premium" : "Free"}
            </Badge>
          </p>
        )}
        <Button
          variant="ghost"
          size="sm"
          className="min-h-11 w-full justify-start px-2 text-[var(--sidebar-foreground)] hover:bg-[var(--sidebar-accent)]"
          onClick={async () => {
            await signOut();
            toast.success("Signed out. See you soon!");
            router.push("/");
            router.refresh();
          }}
        >
          <LogOut className="h-4 w-4" /> Logout
        </Button>
        <Button variant="ghost" size="sm" className="min-h-11 w-full justify-start px-2 text-[var(--sidebar-foreground)] hover:bg-[var(--sidebar-accent)]" asChild>
          <Link href="/"><ArrowLeft className="h-4 w-4" /> Back to website</Link>
        </Button>
      </div>
    </div>
  );

  return (
    <div className="mx-auto flex max-w-[90rem] gap-0 px-0 sm:px-4 lg:px-6 lg:py-6">
      <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-72 shrink-0 overflow-y-auto rounded-l-xl bg-background text-[var(--sidebar-foreground)] lg:block" aria-label="Dashboard sidebar">
        {sidebar}
      </aside>
      <div className="min-w-0 flex-1 lg:rounded-r-xl lg:border lg:bg-background">
        <div className="sticky top-16 z-30 flex items-center gap-2 border-b bg-background px-4 py-3 lg:hidden">
          <Button variant="ghost" size="icon" onClick={() => setMobileOpen((v) => !v)} aria-label="Toggle dashboard menu" aria-expanded={mobileOpen}>
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
          <span className="min-w-0 truncate font-semibold capitalize">{role} Dashboard</span>
          <Table2 className="ml-auto h-4 w-4 text-muted-foreground lg:hidden" aria-hidden />
        </div>
        {mobileOpen && (
          <div className="bg-background text-[var(--sidebar-foreground)] lg:hidden">{sidebar}</div>
        )}
        <div className="p-4 sm:p-6 lg:p-8">
          <Reveal key={pathname} y={8} amount="some">{children}</Reveal>
        </div>
      </div>
    </div>
  );
}
