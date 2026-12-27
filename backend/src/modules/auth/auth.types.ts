import type {
  InvitationRepository,
  PublishedInvitationRepository,
} from "../invitations/invitations.repository.js";
import type {
  RsvpRepository,
  PublicRsvpRepository,
} from "../rsvp/rsvp.repository.js";
export type OwnerRepository = InvitationRepository & RsvpRepository;
export type PublicRepository = PublishedInvitationRepository &
  PublicRsvpRepository;
export type ApplicationStore = OwnerRepository & PublicRepository;
export type AuthContext = { ownerId: string; repository: OwnerRepository };
export type VerifyToken = (token: string) => Promise<string | null>;
export type RepositoryForToken = (token: string) => OwnerRepository;
