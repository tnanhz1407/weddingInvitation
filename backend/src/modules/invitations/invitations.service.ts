import { randomBytes, randomUUID } from "node:crypto";
import { HttpError, invitationNotFound } from "../../shared/http/http-error.js";
import type {
  InvitationRepository,
  PublishedInvitationRepository,
} from "./invitations.repository.js";
import type { PublicInvitation } from "./invitations.types.js";
import { parseInvitation } from "./invitations.validation.js";

export class InvitationService {
  list(repo: InvitationRepository, ownerId: string) {
    return repo.list(ownerId);
  }
  async create(repo: InvitationRepository, ownerId: string, raw: unknown) {
    const data = parseInvitation(raw);
    if (!data)
      throw new HttpError(400, "Vui lòng kiểm tra thông tin bắt buộc.");
    return repo.create({
      ...data,
      id: randomUUID(),
      owner_id: ownerId,
      slug: randomBytes(12).toString("hex"),
      status: "draft",
      created_at: new Date().toISOString(),
    });
  }
  async detail(repo: InvitationRepository, ownerId: string, id: string) {
    const row = await repo.owned(id, ownerId);
    if (!row) throw invitationNotFound();
    return row;
  }
  async update(
    repo: InvitationRepository,
    ownerId: string,
    id: string,
    raw: unknown,
  ) {
    const data = parseInvitation(raw);
    if (!data) throw new HttpError(400, "Thông tin thiệp không hợp lệ.");
    const row = await repo.update(id, ownerId, data);
    if (!row) throw invitationNotFound();
    return row;
  }
  async setPublished(
    repo: InvitationRepository,
    ownerId: string,
    id: string,
    published: boolean,
  ) {
    const row = await repo.update(id, ownerId, {
      status: published ? "published" : "draft",
    });
    if (!row) throw invitationNotFound();
    return row;
  }
  async publicDetail(
    repo: PublishedInvitationRepository,
    slug: string,
  ): Promise<PublicInvitation> {
    const row = await repo.public(slug);
    if (!row) throw invitationNotFound();
    // Explicit allowlist, rather than copying owner/id fields.
    const {
      slug: publicSlug,
      status,
      template,
      bride,
      groom,
      date,
      time,
      venue,
      address,
      message,
      story,
      dress_code,
      photo_url,
    } = row;
    return {
      slug: publicSlug,
      status,
      template,
      bride,
      groom,
      date,
      time,
      venue,
      address,
      message,
      story,
      dress_code,
      photo_url,
    };
  }
}
