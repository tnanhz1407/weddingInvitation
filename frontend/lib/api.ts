"use client";
import { createClient } from "@supabase/supabase-js";
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
export const apiBase =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
export const authClient =
  supabaseUrl && publishableKey
    ? createClient(supabaseUrl, publishableKey)
    : null;

interface RequestOptions {
  method?: "GET" | "POST" | "PATCH";
  body?: unknown;
  required?: boolean;
}

export function errorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "Không thể thực hiện yêu cầu. Vui lòng thử lại.";
}
export async function token(): Promise<string | null> {
  if (authClient) {
    const { data } = await authClient.auth.getSession();
    return data.session?.access_token ?? null;
  }
  return typeof window === "undefined"
    ? null
    : window.localStorage.getItem("wedding_demo_token");
}
export async function request<T = unknown>(
  path: string,
  { method = "GET", body, required = false }: RequestOptions = {},
): Promise<T> {
  const access = required ? await token() : null;
  if (required && !access) throw new Error("Vui lòng đăng nhập.");
  const res = await fetch(apiBase + path, {
    method,
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
      ...(access ? { Authorization: "Bearer " + access } : {}),
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
  const data: unknown = await res.json().catch(() => null);
  if (!res.ok) {
    const detail =
      typeof data === "object" &&
      data !== null &&
      "error" in data &&
      typeof data.error === "string"
        ? data.error
        : "Không thể thực hiện yêu cầu. Vui lòng thử lại.";
    throw new Error(detail);
  }
  return data as T;
}
export async function logout(): Promise<void> {
  if (authClient) await authClient.auth.signOut();
  else if (typeof window !== "undefined")
    window.localStorage.removeItem("wedding_demo_token");
}
