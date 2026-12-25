import { Suspense } from "react";
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ThemeToaster } from "@/components/shared/theme-toaster";
import "./globals.css";
import { ThemeProvider } from "@/hooks/use-theme";
import { CartProvider } from "@/components/cart/cart-provider";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { MobileBottomNav } from "@/components/layout/mobile-bottom-nav";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "PizzaHub — Hot & Fresh Pizza Delivery", template: "%s | PizzaHub" },
  description: "Browse approved pizzas from local vendors, place orders and get hot, fresh pizza delivered to your door.",
};

const themeInitScript = `(function(){try{var t=localStorage.getItem('pizzahub-theme');if(t==='dark'){document.documentElement.classList.add('dark');}}catch(e){}})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="flex min-h-full flex-col">
        <ThemeProvider>
          <CartProvider>
          <Suspense fallback={<header className="h-16 border-b bg-background" aria-hidden="true" />}>
            <Navbar />
          </Suspense>
          <main className="flex-1">{children}</main>
          <Footer />
          <Suspense fallback={null}>
            <MobileBottomNav />
          </Suspense>
          <ThemeToaster />
          </CartProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
