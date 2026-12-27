import { createApp, demoStore } from "./app.js";
import { supabaseAdapter } from "./infrastructure/persistence/supabase.store.js";
import { readConfig } from "./shared/config/env.js";
const config = readConfig();
const adapter = config.demo
  ? { store: demoStore() }
  : supabaseAdapter(config.url!, config.publishable!);
createApp({ ...adapter, demo: config.demo, origin: config.origin }).listen(
  config.port,
  config.host,
  () => console.log("WeddingInvitation API listening on " + config.port),
);
