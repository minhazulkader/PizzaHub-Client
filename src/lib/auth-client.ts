import { createAuthClient } from "better-auth/react";
import { jwtClient, inferAdditionalFields } from "better-auth/client/plugins";
import type { auth } from "./auth";

export const authClient = createAuthClient({
  plugins: [jwtClient(), inferAdditionalFields<typeof auth>()],
});

export const { signIn, signUp, signOut, useSession } = authClient;

/**
 * Obtain a short-lived Better Auth JWT (15m) for Express JWKS verification.
 * GET /api/auth/token is the JWT plugin'sofficial endpoint; the session
 * cookie authenticates this call.
 */
export async function getAccessToken(): Promise<string | null> {
  try {
    const res = await fetch("/api/auth/token", { credentials: "include", cache: "no-store" });
    if (!res.ok) return null;
    const json = (await res.json()) as { token?: string };
    return json.token ?? null;
  } catch {
    return null;
  }
}
