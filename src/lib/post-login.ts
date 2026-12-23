"use client";

import { api } from "./api-client";
import { dashboardForRole, type User } from "@/types";

/**
 * After authentication: apply a guarded one-time OAuth role intent
 * (customer->vendor within minutes of signup), then route by the
 * authoritative role returned by Express /users/me.
 */
export async function resolvePostLoginRedirect(callbackUrl?: string | null): Promise<string> {
  try {
    const intended = window.localStorage.getItem("pizzahub-intended-role");
    if (intended === "vendor") {
      try {
        await api.post<User>("/users/set-intended-role", { role: "vendor" });
      } catch { /* already vendor, or window expired — fall through to real role */ }
      window.localStorage.removeItem("pizzahub-intended-role");
    }
    const me = await api.get<User>("/users/me");
    const base = dashboardForRole(me.role);
    if (callbackUrl && callbackUrl.startsWith("/") && !callbackUrl.startsWith("/dashboard")) return callbackUrl;
    return me.role === "vendor" || me.role === "customer" || me.role === "admin" ? base : "/dashboard/customer";
  } catch {
    return callbackUrl && callbackUrl.startsWith("/") ? callbackUrl : "/dashboard/customer";
  }
}
