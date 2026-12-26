"use client";

import { useEffect, useState } from "react";
import { useSession } from "@/lib/auth-client";
import { api } from "@/lib/api-client";
import type { User } from "@/types";
import type { RealtimeEventDetail } from "./use-realtime";

// Module-level in-flight dedupe: Navbar, MobileBottomNav and the dashboard
// shell each mount this hook, and without sharing they fire one /users/me
// request per instance on the same page load. Keyed by user id so an account
// switch never reuses another account's flight.
let meFlight: { key: string; promise: Promise<User> } | null = null;
function fetchMeShared(userId: string): Promise<User> {
  if (meFlight && meFlight.key === userId) return meFlight.promise;
  const promise = api.get<User>("/users/me").finally(() => {
    if (meFlight?.promise === promise) meFlight = null;
  });
  meFlight = { key: userId, promise };
  return promise;
}

interface SessionUser {
  id?: string;
  _id?: string;
  name?: string;
  email?: string;
  image?: string | null;
  role?: string;
  businessName?: string | null;
  subscriptionPlan?: string;
}

/**
 * Session-user (role etc.) merged with the authoritative Express /users/me record,
 * which re-reads role/blocked/subscription from MongoDB on every call.
 */
export function useCurrentUser() {
  const { data: session, isPending } = useSession();
  const [dbUser, setDbUser] = useState<User | null>(null);
  const [loadingDb, setLoadingDb] = useState(false);
  const sessionUser = (session?.user ?? null) as SessionUser | null;
  const userId = sessionUser?.id ?? sessionUser?._id ?? null;

  useEffect(() => {
    if (!userId) {
      setDbUser(null);
      return;
    }
    let cancelled = false;
    setLoadingDb(true);
    fetchMeShared(userId)
      .then((u) => { if (!cancelled) setDbUser(u); })
      .catch(() => { if (!cancelled) setDbUser(null); })
      .finally(() => { if (!cancelled) setLoadingDb(false); });
    return () => { cancelled = true; };
  }, [userId]);

  // Live-sync profile/plan/blocked changes pushed over the realtime stream.
  useEffect(() => {
    if (!userId) return;
    const handler = (e: Event) => {
      const type = (e as CustomEvent<RealtimeEventDetail>).detail?.type ?? "";
      if (type.startsWith("user.") || type.startsWith("subscription.")) {
        api.get<User>("/users/me").then(setDbUser).catch(() => undefined);
      }
    };
    window.addEventListener("pizzahub:realtime", handler);
    return () => window.removeEventListener("pizzahub:realtime", handler);
  }, [userId]);

  const user: User | null = dbUser ?? (
    sessionUser
      ? {
          _id: userId ?? "",
          name: sessionUser.name ?? "User",
          email: sessionUser.email ?? "",
          image: sessionUser.image ?? null,
          role: (sessionUser.role as User["role"]) ?? "customer",
          businessName: sessionUser.businessName ?? null,
          subscriptionPlan: (sessionUser.subscriptionPlan as User["subscriptionPlan"]) ?? "free",
        }
      : null
  );

  return { user, sessionUser, isPending: isPending || loadingDb, isAuthenticated: Boolean(sessionUser) };
}
