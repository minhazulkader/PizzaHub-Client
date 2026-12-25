"use client";

import { Toaster } from "sonner";
import { useTheme } from "@/hooks/use-theme";

/** Toasts follow the app theme toggle (not just the OS preference). */
export function ThemeToaster() {
  const { theme } = useTheme();
  return <Toaster richColors position="top-right" theme={theme} />;
}
