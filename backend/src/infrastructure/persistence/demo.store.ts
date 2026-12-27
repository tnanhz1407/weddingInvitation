import { randomUUID } from "node:crypto";
import type { ApplicationStore } from "../../modules/auth/auth.types.js";
import type { InvitationRecord } from "../../modules/invitations/invitations.types.js";
import type { RsvpRecord } from "../../modules/rsvp/rsvp.types.js";
import { invitationNotFound } from "../../shared/http/http-error.js";
export function demoStore(): ApplicationStore {
  const rows = new Map<string, InvitationRecord>(),
    responses = new Map<string, RsvpRecord[]>();
  const store: ApplicationStore = {
    async list(owner) {
      return [...rows.values()]
        .filter((r) => r.owner_id === owner)
        .sort((a, b) => b.created_at.localeCompare(a.created_at));
    },
    async create(record) {
      rows.set(record.id, record);
      return record;
    },
    async owned(id, owner) {
      const row = rows.get(id);
      return row?.owner_id === owner ? row : null;
    },
    async update(id, owner, patch) {
      const row = await store.owned(id, owner);
      if (!row) return null;
      const next = { ...row, ...patch };
      rows.set(id, next);
      return next;
    },
    async public(slug) {
      return (
        [...rows.values()].find(
          (r) => r.slug === slug && r.status === "published",
        ) ?? null
      );
    },
    async addRsvp(input, slug) {
      const row = [...rows.values()].find(
        (r) => r.slug === slug && r.status === "published",
      );
      if (!row) throw invitationNotFound();
      const record: RsvpRecord = {
        ...input,
        id: randomUUID(),
        invitation_id: row.id,
        created_at: new Date().toISOString(),
      };
      const list = responses.get(row.id) ?? [];
      list.push(record);
      responses.set(row.id, list);
      return record;
    },
    async rsvps(id) {
      return responses.get(id) ?? [];
    },
  };
  return store;
}
