export function readConfig(env: NodeJS.ProcessEnv = process.env) {
  const demo = env.DEMO_MODE === "true" && env.NODE_ENV !== "production";
  const port = Number(env.PORT || 4000);
  if (!Number.isInteger(port) || port < 1 || port > 65535)
    throw new Error("Invalid PORT.");
  const url = env.SUPABASE_URL,
    publishable = env.SUPABASE_PUBLISHABLE_KEY;
  if (!demo && (!url || !publishable))
    throw new Error(
      "Missing Supabase configuration. Set environment variables or DEMO_MODE=true for local development.",
    );
  return {
    demo,
    port,
    origin: env.WEB_ORIGIN || "http://localhost:3000",
    url,
    publishable,
    host: demo ? "127.0.0.1" : "0.0.0.0",
  };
}
