"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Pizza, ShoppingCart, CircleUserRound } from "lucide-react";
import { useCart } from "@/components/cart/cart-provider";
import { useCurrentUser } from "@/hooks/use-current-user";
import { dashboardForRole } from "@/types";
import { cn } from "@/lib/utils";

/**
 * App-like bottom navigation for the public customer journey on small
 * screens. Hidden on dashboard/auth/payment routes, which have their own
 * navigation. Includes a spacer so page content is never obscured.
 */
export function MobileBottomNav() {
  const pathname = usePathname();
  const { count } = useCart();
  const { user, isAuthenticated } = useCurrentUser();

  // Visible across the customer journey (public pages, auth, and the
  // customer dashboard incl. Account/Profile). Hidden only on vendor/admin
  // dashboards (own sidebar navigation) and transient payment pages.
  if (
    pathname.startsWith("/dashboard/vendor") ||
    pathname.startsWith("/dashboard/admin") ||
    pathname.startsWith("/payment")
  ) {
    return null;
  }

  const accountHref = isAuthenticated && user ? dashboardForRole(user.role) : "/sign-in";
  const items = [
    { href: "/", label: "Home", icon: Home, active: pathname === "/" },
    { href: "/browse-menu", label: "Browse", icon: Pizza, active: pathname.startsWith("/browse-menu") || pathname.startsWith("/menu/") },
    { href: "/cart", label: "Cart", icon: ShoppingCart, active: pathname.startsWith("/cart"), badge: count },
    { href: accountHref, label: "Account", icon: CircleUserRound, active: pathname.startsWith("/dashboard/customer") || pathname.startsWith("/sign-in") },
  ];

  return (
    <>
      <div className="h-16 md:hidden" aria-hidden="true" />
      <nav
        aria-label="Primary mobile"
        className="fixed inset-x-0 bottom-0 z-40 border-t bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
      >
        <div className="grid grid-cols-4">
          {items.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              aria-current={item.active ? "page" : undefined}
              className={cn(
                "relative flex min-h-14 flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors",
                item.active ? "text-primary" : "text-muted-foreground hover:text-foreground"
              )}
            >
              <item.icon className="h-5 w-5" />
              {item.label}
              {"badge" in item && typeof item.badge === "number" && item.badge > 0 && (
                <span className="absolute right-1/2 top-1 flex h-5 min-w-5 translate-x-4 items-center justify-center rounded-full bg-primary px-1 text-[11px] font-bold text-primary-foreground">
                  {item.badge}
                </span>
              )}
            </Link>
          ))}
        </div>
      </nav>
    </>
  );
}
