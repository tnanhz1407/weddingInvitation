"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { AuthSession } from "../auth/auth-provider";
import { invitationsApi } from "./invitations.api";
import { invitationKeys } from "./query-keys";
import type {
  InvitationFields,
  InvitationRecord,
  Attendance,
} from "../../types/invitation";
import { HttpError } from "../../lib/http-client";
const requireSession = (session: AuthSession | null) => {
  if (!session) throw new HttpError("Vui lòng đăng nhập.", 401);
  return session;
};

export function useInvitationsQuery(session: AuthSession | null) {
  return useQuery({
    queryKey: invitationKeys.list(session?.scope ?? "signed-out"),
    queryFn: ({ signal }) =>
      invitationsApi.list(requireSession(session).accessToken, signal),
    enabled: !!session,
  });
}
export function useInvitationQuery(session: AuthSession | null, id?: string) {
  return useQuery({
    queryKey: invitationKeys.detail(session?.scope ?? "signed-out", id ?? ""),
    queryFn: ({ signal }) =>
      invitationsApi.detail(id!, requireSession(session).accessToken, signal),
    enabled: !!session && !!id,
  });
}
export function useRsvpsQuery(session: AuthSession | null, id?: string) {
  return useQuery({
    queryKey: invitationKeys.rsvps(session?.scope ?? "signed-out", id ?? ""),
    queryFn: ({ signal }) =>
      invitationsApi.rsvps(id!, requireSession(session).accessToken, signal),
    enabled: !!session && !!id,
    staleTime: 0,
  });
}
export function usePublicInvitationQuery(slug: string) {
  return useQuery({
    queryKey: invitationKeys.public(slug),
    queryFn: ({ signal }) => invitationsApi.publicDetail(slug, signal),
    staleTime: 0,
    gcTime: 60000,
    retry: false,
  });
}
export function useSaveInvitationMutation(session: AuthSession | null) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id?: string; data: InvitationFields }) =>
      invitationsApi.save(id, data, requireSession(session).accessToken),
    onSuccess: async (record: InvitationRecord) => {
      // Invalidate only this session (no writes back to a removed private cache).
      if (session)
        await client.invalidateQueries({
          queryKey: invitationKeys.session(session.scope),
        });
      await client.invalidateQueries({
        queryKey: invitationKeys.public(record.slug),
      });
    },
    gcTime: 0,
  });
}
export function usePublicationMutation(session: AuthSession | null) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, published }: { id: string; published: boolean }) =>
      invitationsApi.setPublished(
        id,
        published,
        requireSession(session).accessToken,
      ),
    onSuccess: async (record: InvitationRecord) => {
      if (session)
        await client.invalidateQueries({
          queryKey: invitationKeys.session(session.scope),
        });
      await client.invalidateQueries({
        queryKey: invitationKeys.public(record.slug),
      });
    },
    gcTime: 0,
  });
}
export function useSubmitRsvpMutation(slug: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (body: {
      name: string;
      attendance: Attendance;
      count: number;
      message: string;
    }) => invitationsApi.submitRsvp(slug, body),
    onSuccess: () =>
      client.invalidateQueries({ queryKey: invitationKeys.privateRoot }),
    gcTime: 0,
  });
}
