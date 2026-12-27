import type { RsvpInput, RsvpRecord } from "./rsvp.types.js";
export interface RsvpRepository {
  rsvps(invitationId: string): Promise<RsvpRecord[]>;
}
export interface PublicRsvpRepository {
  addRsvp(input: RsvpInput, slug: string): Promise<unknown>;
}
