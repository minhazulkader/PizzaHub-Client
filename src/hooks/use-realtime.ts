"use client";

import { useEffect, useRef } from "react";
import { API_URL } from "@/constants";
import { getAccessToken } from "@/lib/auth-client";

export interface RealtimeEventDetail {
  type: string;
  data: Record<string, unknown>;
}

const REALTIME_EVENT = "pizzahub:realtime";
const REALTIME_SYNC = "pizzahub:realtime-sync";

// Single shared SSE stream (fetch-based so the Bearer JWT header can be sent;
// EventSource cannot). Refcounted: starts with the first subscriber and
// aborts when the last one unmounts. Reconnects with backoff and emits a
// sync event on (re)connect so consumers refetch authoritative data.
let refCount = 0;
let abortController: AbortController | null = null;
let running = false;
let everConnected = false;

function dispatch(type: string, data: Record<string, unknown>) {
  window.dispatchEvent(new CustomEvent<RealtimeEventDetail>(REALTIME_EVENT, { detail: { type, data } }));
}

async function connectLoop() {
  if (running) return;
  running = true;
  let attempt = 0;
  while (refCount > 0) {
    try {
      const token = await getAccessToken();
      abortController = new AbortController();
      const res = await fetch(`${API_URL}/events`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        signal: abortController.signal,
        cache: "no-store",
      });
      if (!res.ok || !res.body) throw new Error(`events stream unavailable (${res.status})`);
      attempt = 0;
      // Only refetch-on-sync after a *re*connect: components already fetch
      // on mount, so the first connect must not duplicate those requests.
      if (everConnected) window.dispatchEvent(new Event(REALTIME_SYNC));
      everConnected = true;
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        let sep: number;
        while ((sep = buffer.indexOf("\n\n")) >= 0) {
          const raw = buffer.slice(0, sep);
          buffer = buffer.slice(sep + 2);
          let type = "message";
          const dataLines: string[] = [];
          for (const line of raw.split("\n")) {
            if (line.startsWith("event:")) type = line.slice(6).trim();
            else if (line.startsWith("data:")) dataLines.push(line.slice(5).trim());
          }
          if (type === "connected" || dataLines.length === 0) continue;
          let data: Record<string, unknown> = {};
          try { data = JSON.parse(dataLines.join("\n")) as Record<string, unknown>; } catch { /* keep {} */ }
          dispatch(type, data);
        }
      }
      throw new Error("events stream ended");
    } catch {
      if (refCount === 0) break;
      attempt += 1;
      const wait = Math.min(10000, 1000 * 2 ** Math.min(attempt, 4));
      await new Promise((r) => setTimeout(r, wait));
    }
  }
  running = false;
  abortController = null;
}

/** Opens the shared realtime connection while mounted. */
export function useRealtimeConnection() {
  useEffect(() => {
    refCount += 1;
    void connectLoop();
    return () => {
      refCount -= 1;
      if (refCount <= 0) {
        refCount = 0;
        abortController?.abort();
      }
    };
  }, []);
}

/**
 * Refetch authoritative data whenever a realtime event arrives (or the
 * stream (re)connects, recovering missed updates). Bursts are coalesced.
 */
export function useRealtimeRefresh(refetch: () => void | Promise<unknown>) {
  const refetchRef = useRef(refetch);
  useEffect(() => {
    refetchRef.current = refetch;
  }, [refetch]);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const handler = () => {
      window.clearTimeout(timer);
      timer = setTimeout(() => void refetchRef.current(), 250);
    };
    window.addEventListener(REALTIME_EVENT, handler);
    window.addEventListener(REALTIME_SYNC, handler);
    return () => {
      window.removeEventListener(REALTIME_EVENT, handler);
      window.removeEventListener(REALTIME_SYNC, handler);
      window.clearTimeout(timer);
    };
  }, []);
}
