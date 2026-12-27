import { HttpError, invitationNotFound } from "../../shared/http/http-error.js";
import type {
  InvitationRepository,
  PublishedInvitationRepository,
} from "../invitations/invitations.repository.js";
import type {
  RsvpRepository,
  PublicRsvpRepository,
} from "./rsvp.repository.js";
import { parseRsvp } from "./rsvp.validation.js";

export class RsvpService {
  private readonly rate = new Map<string, { at: number; n: number }>();
  async submit(
    repo: PublishedInvitationRepository & PublicRsvpRepository,
    slug: string,
    ip: string,
    raw: unknown,
  ) {
    if (!(await repo.public(slug))) throw invitationNotFound();
    const input = parseRsvp(raw);
    if (!input) throw new HttpError(400, "Vui lòng kiểm tra phản hồi.");
    const key = ip + "|" + slug,
      now = Date.now();
    for (const [k, v] of this.rate) if (now - v.at > 60000) this.rate.delete(k);
    const prior = this.rate.get(key);
    if (prior && prior.n >= 5)
      throw new HttpError(429, "Vui lòng thử lại sau.");
    this.rate.set(key, { at: now, n: (prior?.n ?? 0) + 1 });
    await repo.addRsvp(input, slug);
    return { ok: true };
  }
  async list(
    repo: InvitationRepository & RsvpRepository,
    ownerId: string,
    id: string,
  ) {
    if (!(await repo.owned(id, ownerId))) throw invitationNotFound();
    return repo.rsvps(id);
  }
}
