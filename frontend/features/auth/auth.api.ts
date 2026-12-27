"use client";
import { createClient } from "@supabase/supabase-js";
import { request } from "../../lib/api";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
export const authClient =
  supabaseUrl && publishableKey
    ? createClient(supabaseUrl, publishableKey)
    : null;
export const health = (signal?: AbortSignal) =>
  request<{ ok: boolean; demo: boolean }>("/health", { signal });
export const createDemoSession = () =>
  request<{ token: string }>("/auth/demo", { method: "POST", body: {} });
export function demoToken(): string | null {
  return typeof window === "undefined"
    ? null
    : localStorage.getItem("wedding_demo_token");
}
export async function signOut(): Promise<void> {
  if (authClient) {
    const { error } = await authClient.auth.signOut();
    if (error) throw error;
  } else if (typeof window !== "undefined")
    localStorage.removeItem("wedding_demo_token");
}
