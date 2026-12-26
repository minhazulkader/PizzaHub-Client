import { createAuthClient } from "better-auth/react";
import { jwtClient, inferAdditionalFields } from "better-auth/client/plugins";
import type { auth } from "./auth";

export const authClient = createAuthClient({
  plugins: [jwtClient(), inferAdditionalFields<typeof auth>()],
});

export const { signIn, signUp, useSession } = authClient;

let cachedToken: { token: string; expiresAtMs: number } | null = null;

/**
 * Drop the cached JWT. Must run after every successful sign-in/sign-up so
 * the next backend call mints a token for the just-authenticated account
 * instead of reusing a previous account's still-valid token.
 */
export function clearAccessTokenCache() {
  cachedToken = null;
}

export async function signOut(...args: Parameters<typeof authClient.signOut>) {
  cachedToken = null;
  return authClient.signOut(...args);
}

function tokenExpiryMs(token: string): number {
  try {
    const payload = token.split(".")[1];
    const json = JSON.parse(atob(payload.replace(/-/g, "+").replace(/_/g, "/"))) as { exp?: number };
    return typeof json.exp === "number" ? json.exp * 1000 : 0;
  } catch {
    return 0;
  }
}

/**
 * Obtain a short-lived Better Auth JWT (15m) for Express JWKS verification.
 * GET /api/auth/token is the JWT plugin'sofficial endpoint; the session
 * cookie authenticates this call.
 */
export async function getAccessToken(): Promise<string | null> {
  // JWTs live 15 minutes; reuse the cached token until shortly before its
  // expiry instead of hitting /api/auth/token on every API call.
  if (cachedToken && cachedToken.expiresAtMs - Date.now() > 60000) {
    return cachedToken.token;
  }
  try {
    const res = await fetch("/api/auth/token", { credentials: "include", cache: "no-store" });
    if (!res.ok) return null;
    const json = (await res.json()) as { token?: string };
    if (!json.token) return null;
    cachedToken = { token: json.token, expiresAtMs: tokenExpiryMs(json.token) };
    return json.token;
  } catch {
    return null;
  }
}
