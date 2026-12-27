import { createClient } from "@supabase/supabase-js";
export function supabaseAdapter(url, publishable) {
  const options = {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  };
  const publicClient = createClient(url, publishable, options);
  const get = async (p) => {
    const { data, error } = await p;
    if (error) {
      const err = new Error(error.message);
      if (error.code === "P0002") err.status = 404;
      if (error.code === "P0001" && error.message === "RSVP_RATE_LIMIT")
        err.status = 429;
      throw err;
    }
    return data;
  };
  return {
    verifyToken: async (token) => {
      const { data, error } = await publicClient.auth.getUser(token);
      return error ? null : data.user?.id;
    },
    storeForToken: (token) => {
      const db = createClient(url, publishable, {
        ...options,
        global: { headers: { Authorization: "Bearer " + token } },
      });
      return {
        list: (owner) =>
          get(
            db
              .from("invitations")
              .select("*")
              .eq("owner_id", owner)
              .order("created_at", { ascending: false }),
          ),
        create: (record) =>
          get(db.from("invitations").insert(record).select().single()),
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
          get(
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
      addRsvp: (record, slug) =>
        get(
          publicClient.rpc("submit_public_rsvp", {
            p_slug: slug,
            p_name: record.name,
            p_attendance: record.attendance,
            p_count: record.count,
            p_message: record.message,
          }),
        ),
    },
  };
}
