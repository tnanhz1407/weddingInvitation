import { createClient, type PostgrestError } from "@supabase/supabase-js";
import type { Database } from "./database.types.js";
import type {
  OwnerRepository,
  PublicRepository,
  RepositoryForToken,
  VerifyToken,
} from "../../modules/auth/auth.types.js";
import { HttpError, invitationNotFound } from "../../shared/http/http-error.js";
type Result<T> = { data: T | null; error: PostgrestError | null };
async function get<T>(query: PromiseLike<Result<T>>): Promise<T | null> {
  const { data, error } = await query;
  if (error) {
    if (error.code === "P0002") throw invitationNotFound();
    if (error.code === "P0001" && error.message === "RSVP_RATE_LIMIT")
      throw new HttpError(429, "Vui lòng thử lại sau.");
    throw new Error("Supabase operation failed");
  }
  return data;
}
async function required<T>(query: PromiseLike<Result<T>>): Promise<T> {
  const data = await get(query);
  if (data === null) throw new Error("Missing Supabase result");
  return data;
}
export function supabaseAdapter(
  url: string,
  publishable: string,
): {
  verifyToken: VerifyToken;
  storeForToken: RepositoryForToken;
  store: PublicRepository;
} {
  const options = {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  };
  const publicClient = createClient<Database>(url, publishable, options);
  return {
    verifyToken: async (token) => {
      const { data, error } = await publicClient.auth.getUser(token);
      return error ? null : (data.user?.id ?? null);
    },
    storeForToken: (token): OwnerRepository => {
      const db = createClient<Database>(url, publishable, {
        ...options,
        global: { headers: { Authorization: "Bearer " + token } },
      });
      return {
        list: (owner) =>
          required(
            db
              .from("invitations")
              .select("*")
              .eq("owner_id", owner)
              .order("created_at", { ascending: false }),
          ),
        create: (record) =>
          required(db.from("invitations").insert(record).select().single()),
        owned: (id, owner) =>
          get(
            db
              .from("invitations")
              .select("*")
              .eq("id", id)
              .eq("owner_id", owner)
              .maybeSingle(),
          ),
        update: (id, owner, patch) =>
          get(
            db
              .from("invitations")
              .update(patch)
              .eq("id", id)
              .eq("owner_id", owner)
              .select()
              .maybeSingle(),
          ),
        rsvps: (id) =>
          required(
            db
              .from("rsvps")
              .select("*")
              .eq("invitation_id", id)
              .order("created_at", { ascending: false }),
          ),
      };
    },
    store: {
      public: (slug) =>
        get(publicClient.rpc("get_public_invitation", { p_slug: slug })),
      addRsvp: (input, slug) =>
        required(
          publicClient.rpc("submit_public_rsvp", {
            p_slug: slug,
            p_name: input.name,
            p_attendance: input.attendance,
            p_count: input.count,
            p_message: input.message,
          }),
        ),
    },
  };
}
