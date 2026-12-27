import { createApp, demoStore } from "./app.mjs";
import { supabaseAdapter } from "./supabase.mjs";
const demo =
  process.env.DEMO_MODE === "true" && process.env.NODE_ENV !== "production";
const { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } = process.env;
if (!demo && (!SUPABASE_URL || !SUPABASE_PUBLISHABLE_KEY))
  throw new Error(
    "Missing Supabase configuration. Set environment variables or DEMO_MODE=true for local development.",
  );
const adapter = demo
  ? { store: demoStore() }
  : supabaseAdapter(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
createApp({
  ...adapter,
  demo,
  origin: process.env.WEB_ORIGIN || "http://localhost:3000",
}).listen(
  Number(process.env.PORT || 4000),
  demo ? "127.0.0.1" : "0.0.0.0",
  () => console.log("WeddingInvitation API listening"),
);
