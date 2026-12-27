import type { QueryClient } from "@tanstack/react-query";

// A local session nonce is used as a cache namespace. Neither access
// tokens nor any other credentials are stored in a query key.
export const invitationKeys = {
  privateRoot: ["private"] as const,
  session: (scope: string) => ["private", scope, "invitations"] as const,
  list: (scope: string) => [...invitationKeys.session(scope), "list"] as const,
  detail: (scope: string, id: string) =>
    [...invitationKeys.session(scope), "detail", id] as const,
  rsvps: (scope: string, id: string) =>
    [...invitationKeys.session(scope), "rsvps", id] as const,
  public: (slug: string) => ["public", "invitation", slug] as const,
};

export async function clearPrivateQueries(client: QueryClient) {
  const cancellation = client.cancelQueries({
    queryKey: invitationKeys.privateRoot,
  });
  client.removeQueries({ queryKey: invitationKeys.privateRoot });
  client.getMutationCache().clear();
  await cancellation;
}
