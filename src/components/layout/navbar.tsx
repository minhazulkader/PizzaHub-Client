"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Pizza, Moon, Sun, ChevronDown, LayoutDashboard, Settings, LogOut, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useSession, signOut } from "@/lib/auth-client";
import { useCurrentUser } from "@/hooks/use-current-user";
import { useTheme } from "@/hooks/use-theme";
import { useCart } from "@/components/cart/cart-provider";
import { dashboardForRole, type Role } from "@/types";
import { cn } from "@/lib/utils";
import { UserAvatar } from "@/components/shared/user-avatar";
import { toast } from "sonner";

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session } = useSession();
  const { user } = useCurrentUser();
  const { toggleTheme } = useTheme();
  const { count: cartCount } = useCart();

  const role = (user?.role ?? session?.user?.role ?? "customer") as Role;
  const dashboardHref = dashboardForRole(role);
  const loggedIn = Boolean(session?.user);
  const displayName = user?.name ?? session?.user?.name ?? "Account";


  async function handleLogout() {
    await signOut();
    toast.success("Signed out. See you soon!");
    router.push("/");
    router.refresh();
  }

  const links = [
    { href: "/", label: "Home" },
    { href: "/browse-menu", label: "Browse Menu" },
  ];

  const linkClass = (href: string) =>
    cn("text-sm font-medium transition-colors hover:text-primary", pathname === href ? "text-primary" : "text-foreground");

  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8" aria-label="Main">
        <Link href="/" className="flex items-center gap-2 text-xl font-extrabold tracking-tight">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <Pizza className="h-5 w-5" />
          </span>
          Pizza<span className="text-primary">Hub</span>
        </Link>

        <div className="hidden items-center gap-6 md:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className={linkClass(l.href)}>{l.label}</Link>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" asChild className="relative" aria-label={`Cart, ${cartCount} item${cartCount === 1 ? "" : "s"}`}>
            <Link href="/cart">
              <ShoppingCart className="h-5 w-5" />
              {cartCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[11px] font-bold text-primary-foreground">
                  {cartCount}
                </span>
              )}
            </Link>
          </Button>
          <Button variant="ghost" size="icon" onClick={toggleTheme} aria-label="Toggle light and dark mode">
            <span className="dark:hidden"><Moon className="h-5 w-5" /></span>
            <span className="hidden dark:block"><Sun className="h-5 w-5" /></span>
          </Button>

          {loggedIn ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="hidden items-center gap-2 md:inline-flex" aria-label="Profile menu">
                  <UserAvatar image={user?.image ?? session?.user?.image} name={displayName} className="h-8 w-8 text-xs" />
                  <span className="max-w-28 truncate">{displayName}</span>
                  <ChevronDown className="h-4 w-4 opacity-60" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>
                  <span className="block truncate">{displayName}</span>
                  <span className="block text-xs font-normal capitalize text-muted-foreground">{role}</span>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild><Link href={dashboardHref}><LayoutDashboard /> Dashboard</Link></DropdownMenuItem>
                <DropdownMenuItem asChild><Link href={`${dashboardHref}/profile`}><Settings /> Profile Settings</Link></DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={handleLogout}><LogOut /> Logout</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <div className="hidden items-center gap-2 md:flex">
              <Button variant="ghost" asChild><Link href="/sign-in">Sign In</Link></Button>
              <Button asChild><Link href="/sign-up">Sign Up</Link></Button>
            </div>
          )}

        </div>
      </nav>
    </header>
  );
}
