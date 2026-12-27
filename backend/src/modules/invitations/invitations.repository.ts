import type {
  InvitationRecord,
  InvitationPatch,
  PublicInvitation,
} from "./invitations.types.js";

export interface InvitationRepository {
  list(ownerId: string): Promise<InvitationRecord[]>;
  create(record: InvitationRecord): Promise<InvitationRecord>;
  owned(id: string, ownerId: string): Promise<InvitationRecord | null>;
  update(
    id: string,
    ownerId: string,
    patch: InvitationPatch,
  ): Promise<InvitationRecord | null>;
}
export interface PublishedInvitationRepository {
  public(slug: string): Promise<PublicInvitation | null>;
}
