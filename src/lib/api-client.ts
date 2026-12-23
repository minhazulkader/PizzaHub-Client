import { API_URL } from "@/constants";
import { getAccessToken } from "./auth-client";

interface ApiEnvelope<T> {
  success: boolean;
  data: T;
  message?: string;
}

export class ApiClientError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

/**
 * Centralized Express API client.
 * - Obtains a Better Auth JWT via getToken()
 * - Sends `Authorization: Bearer <JWT>` (Express verifies via JWKS)
 * - Supports JSON and multipart bodies
 */
export async function apiFetch<T>(
  path: string,
  options: { method?: string; body?: BodyInit | Record<string, unknown> | null; auth?: boolean } = {}
): Promise<T> {
  const { method = "GET", body, auth = true } = options;
  const headers: Record<string, string> = {};
  let payload: BodyInit | undefined;

  if (body instanceof FormData) {
    payload = body;
  } else if (body !== undefined && body !== null) {
    headers["Content-Type"] = "application/json";
    payload = JSON.stringify(body);
  }

  if (auth) {
    const token = await getAccessToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, { method, headers, body: payload });
  } catch {
    throw new ApiClientError("Could not reach the PizzaHub server. Please try again.", 0);
  }

  const json = (await res.json().catch(() => null)) as ApiEnvelope<T> | null;
  if (!res.ok || !json?.success) {
    throw new ApiClientError(json?.message ?? `Request failed (${res.status})`, res.status);
  }
  return json.data;
}

export const api = {
  get: <T>(path: string, auth = true) => apiFetch<T>(path, { method: "GET", auth }),
  post: <T>(path: string, body?: Record<string, unknown> | FormData | null, auth = true) =>
    apiFetch<T>(path, { method: "POST", body: body ?? null, auth }),
  patch: <T>(path: string, body?: Record<string, unknown> | FormData | null, auth = true) =>
    apiFetch<T>(path, { method: "PATCH", body: body ?? null, auth }),
  delete: <T>(path: string, auth = true) => apiFetch<T>(path, { method: "DELETE", auth }),
};
