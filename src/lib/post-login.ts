"use client";

import { api } from "./api-client";
import { dashboardForRole, type Role, type User } from "@/types";

const ROLES: readonly Role[] = ["customer", "vendor", "admin"];

/**
 * Validate a callback target as a safe internal path. Rejects external or
 * protocol-relative URLs ("//host"), backslashes/control characters,
 * malformed values, and auth-page loops. Returns pathname+search+hash
 * (relative URL parsing against a dummy origin), or null when unsafe.
 */
export function safeInternalPath(raw?: string | null): string | null {
  if (!raw) return null;
  if (/[\u0000-\u001f\u007f\\]/.test(raw)) return null;
  if (!raw.startsWith("/") || raw.startsWith("//")) return null;
  try {
    const url = new URL(raw, "http://pizzahub.internal");
    if (url.origin !== "http://pizzahub.internal") return null;
    const path = url.pathname;
    if (
      path === "/sign-in" || path.startsWith("/sign-in/") ||
      path === "/sign-up" || path.startsWith("/sign-up/")
    ) {
      return null;
    }
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return null;
  }
}

/**
 * Dashboard role segment of a path: "" for bare /dashboard, the segment
 * after /dashboard/, or null when the path is not under /dashboard at all.
 */
function dashboardSegment(pathname: string): string | null {
  const match = pathname.match(/^\/dashboard(?=\/|$)(?:\/([^/]+))?/);
  if (!match) return null;
  return match[1] ?? "";
}

/**
 * After authentication: apply a guarded one-time OAuth role intent
 * (customer->vendor within minutes of signup), then route by the
 * authoritative role returned by Express /users/me. A callback is honored
 * only when it is a safe internal path AND (for dashboard paths) belongs
 * to the verified role's dashboard; a mismatched dashboard callback is
 * replaced with the verified role's dashboard base.
 */
export async function resolvePostLoginRedirect(callbackUrl?: string | null): Promise<string> {
  const callback = safeInternalPath(callbackUrl);
  try {
    const intended = window.localStorage.getItem("pizzahub-intended-role");
    if (intended === "vendor") {
      try {
        await api.post<User>("/users/set-intended-role", { role: "vendor" });
      } catch { /* already vendor, or window expired — fall through to real role */ }
      window.localStorage.removeItem("pizzahub-intended-role");
    }
    const me = await api.get<User>("/users/me");
    const role: Role = ROLES.includes(me.role) ? me.role : "customer";
    const base = dashboardForRole(role);
    if (callback) {
      const cbPath = callback.split(/[?#]/)[0];
      const segment = dashboardSegment(cbPath);
      if (segment === null) return callback;
      if (segment === role || cbPath === base || cbPath.startsWith(`${base}/`)) return callback;
    }
    return base;
  } catch {
    // Role could not be verified: never honor a dashboard callback (its
    // role segment is untrusted). Safe non-dashboard callbacks (e.g. cart)
    // still apply; otherwise fall back to the customer dashboard, whose
    // shell guard corrects to the verified role once /users/me loads.
    if (callback && dashboardSegment(callback.split(/[?#]/)[0]) === null) return callback;
    return "/dashboard/customer";
  }
}
