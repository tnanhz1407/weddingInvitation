"use client";
import { request } from "../../lib/api";
import type {
  InvitationFields,
  InvitationRecord,
  PublicInvitation,
  RsvpRecord,
  Attendance,
} from "../../types/invitation";
const path = (id: string) => "/invitations/" + encodeURIComponent(id);

export const invitationsApi = {
  list: (accessToken: string, signal?: AbortSignal) =>
    request<InvitationRecord[]>("/invitations", {
      required: true,
      accessToken,
      signal,
    }),
  detail: (id: string, accessToken: string, signal?: AbortSignal) =>
    request<InvitationRecord>(path(id), {
      required: true,
      accessToken,
      signal,
    }),
  save: (id: string | undefined, body: InvitationFields, accessToken: string) =>
    request<InvitationRecord>(id ? path(id) : "/invitations", {
      method: id ? "PATCH" : "POST",
      body,
      required: true,
      accessToken,
    }),
  setPublished: (id: string, published: boolean, accessToken: string) =>
    request<InvitationRecord>(
      path(id) + (published ? "/publish" : "/unpublish"),
      { method: "POST", required: true, accessToken },
    ),
  rsvps: (id: string, accessToken: string, signal?: AbortSignal) =>
    request<RsvpRecord[]>(path(id) + "/rsvps", {
      required: true,
      accessToken,
      signal,
    }),
  publicDetail: (slug: string, signal?: AbortSignal) =>
    request<PublicInvitation>("/public/" + encodeURIComponent(slug), {
      signal,
    }),
  submitRsvp: (
    slug: string,
    body: {
      name: string;
      attendance: Attendance;
      count: number;
      message: string;
    },
  ) =>
    request<{ ok: boolean }>("/public/" + encodeURIComponent(slug) + "/rsvp", {
      method: "POST",
      body,
    }),
};
