import Link from "next/link";
import { Pizza, Mail, Phone, MapPin } from "lucide-react";
import { CopyrightYear } from "./copyright-year";

export function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5.02 3.66 9.18 8.44 9.94v-7.03H7.9v-2.9h2.54V9.85c0-2.52 1.5-3.91 3.78-3.91 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.78-1.63 1.57v1.88h2.78l-.45 2.9h-2.33V22c4.78-.76 8.44-4.92 8.44-9.94z" />
    </svg>
  );
}

export function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

export function YoutubeIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M23.5 6.19a3.02 3.02 0 0 0-2.12-2.14C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.38.5A3.02 3.02 0 0 0 .5 6.19C0 8.07 0 12 0 12s0 3.93.5 5.81a3.02 3.02 0 0 0 2.12 2.14c1.88.5 9.38.5 9.38.5s7.5 0 9.38-.5a3.02 3.02 0 0 0 2.12-2.14C24 15.93 24 12 24 12s0-3.93-.5-5.81zM9.55 15.57V8.43L15.82 12l-6.27 3.57z" />
    </svg>
  );
}

export function XIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

export function Footer() {
  return (
    <footer className="border-t bg-[var(--sidebar)] text-[var(--sidebar-foreground)]">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:gap-10 lg:px-8 lg:py-12">
        <div>
          <Link href="/" className="flex items-center gap-2 text-xl font-extrabold">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-primary-foreground">
              <Pizza className="h-5 w-5" />
            </span>
            Pizza<span className="text-primary">Hub</span>
          </Link>
          <p className="mt-4 text-sm leading-relaxed opacity-80">
            Hot, fresh pizza from local vendors you can trust — browsed, ordered and delivered with care, straight to your door.
          </p>
          <div className="mt-5 flex gap-3">
            <a href="https://facebook.com" target="_blank" rel="noreferrer" aria-label="PizzaHub on Facebook" className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--sidebar-accent)] transition hover:bg-primary"><FacebookIcon className="h-4 w-4" /></a>
            <a href="https://x.com" target="_blank" rel="noreferrer" aria-label="PizzaHub on X" className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--sidebar-accent)] transition hover:bg-primary"><XIcon className="h-4 w-4" /></a>
            <a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="PizzaHub on Instagram" className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--sidebar-accent)] transition hover:bg-primary"><InstagramIcon className="h-4 w-4" /></a>
            <a href="https://youtube.com" target="_blank" rel="noreferrer" aria-label="PizzaHub on YouTube" className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--sidebar-accent)] transition hover:bg-primary"><YoutubeIcon className="h-4 w-4" /></a>
          </div>
        </div>

        <nav aria-label="Footer">
          <h3 className="font-semibold">Explore</h3>
          <ul className="mt-4 space-y-2 text-sm opacity-80">
            <li><Link href="/" className="transition-colors hover:text-primary">Home</Link></li>
            <li><Link href="/browse-menu" className="transition-colors hover:text-primary">Browse Menu</Link></li>
            <li><Link href="/browse-menu?category=Classic%20Pizzas" className="transition-colors hover:text-primary">Classic Pizzas</Link></li>
            <li><Link href="/browse-menu?category=Specialty%20%2F%20Gourmet%20Pizzas" className="transition-colors hover:text-primary">Specialty Pizzas</Link></li>
          </ul>
        </nav>

        <nav aria-label="Account">
          <h3 className="font-semibold">Account</h3>
          <ul className="mt-4 space-y-2 text-sm opacity-80">
            <li><Link href="/sign-in" className="transition-colors hover:text-primary">Sign In</Link></li>
            <li><Link href="/sign-up" className="transition-colors hover:text-primary">Sign Up</Link></li>
            {/* prefetch disabled: these routes are proxy-protected, and a logged-out
                prefetch would cache the proxy's sign-in redirect in the router
                cache, breaking post-login soft navigation to the same target. */}
            <li><Link href="/dashboard/customer" prefetch={false} className="transition-colors hover:text-primary">Customer Dashboard</Link></li>
            <li><Link href="/dashboard/vendor" prefetch={false} className="transition-colors hover:text-primary">Vendor Dashboard</Link></li>
            <li><Link href="/dashboard/vendor/subscription" prefetch={false} className="transition-colors hover:text-primary">Vendor Premium</Link></li>
          </ul>
        </nav>

        <div>
          <h3 className="font-semibold">Contact</h3>
          <ul className="mt-4 space-y-3 text-sm opacity-80">
            <li className="flex items-start gap-2.5 leading-relaxed"><MapPin className="mt-0.5 h-4 w-4 shrink-0" /> <span className="min-w-0 [overflow-wrap:anywhere]">Satmasjid Road, Dhanmondi, Dhaka 1205, Bangladesh.</span></li>
            <li className="flex items-start gap-2.5 leading-relaxed"><Mail className="mt-0.5 h-4 w-4 shrink-0" /> <a href="mailto:info@pizzahub.com" className="min-w-0 [overflow-wrap:anywhere] transition-colors hover:text-primary">info@pizzahub.com</a></li>
            <li className="flex items-start gap-2.5 leading-relaxed"><Phone className="mt-0.5 h-4 w-4 shrink-0" /> <span className="min-w-0 [overflow-wrap:anywhere]">+880 1XXX-XXXXXX</span></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-[var(--sidebar-border)] py-4 text-center text-sm opacity-70">
        © <CopyrightYear /> PizzaHub. All rights reserved. Made fresh daily.
      </div>
    </footer>
  );
}
