import { test } from "node:test";
import assert from "node:assert/strict";
import { parseInvitation } from "../src/modules/invitations/invitations.validation.js";
import { InvitationService } from "../src/modules/invitations/invitations.service.js";
import { RsvpService } from "../src/modules/rsvp/rsvp.service.js";
import { demoStore } from "../src/infrastructure/persistence/demo.store.js";
import { HttpError } from "../src/shared/http/http-error.js";

const form = {
  template: "garden",
  bride: "Mai",
  groom: "An",
  date: "2027-03-21",
  time: "11:00",
  venue: "Vườn",
  address: "Hà Nội",
  message: "Mời bạn",
};
test("invitation module validates calendar dates and strips unauthorized values", () => {
  assert.equal(parseInvitation({ ...form, date: "2027-02-29" }), null);
  assert.equal(
    parseInvitation({ ...form, photo_url: "javascript:alert(1)" }),
    null,
  );
  const dto = parseInvitation({
    ...form,
    owner_id: "another-owner",
    status: "published",
    id: "injected",
  });
  assert.ok(dto);
  assert.equal("owner_id" in dto, false);
  assert.equal("status" in dto, false);
  assert.equal("id" in dto, false);
});
test("invitation service creates a draft and isolates two owners at module boundary", async () => {
  const store = demoStore();
  const service = new InvitationService();
  const card = await service.create(store, "owner-a", form);
  assert.equal(card.status, "draft");
  await assert.rejects(
    service.detail(store, "owner-b", card.id),
    (e) => e instanceof HttpError && e.status === 404,
  );
  await assert.rejects(
    service.publicDetail(store, card.slug),
    (e) => e instanceof HttpError && e.status === 404,
  );
  await service.setPublished(store, "owner-a", card.id, true);
  const publicCard = await service.publicDetail(store, card.slug);
  assert.equal(publicCard.bride, "Mai");
  assert.equal("owner_id" in publicCard, false);
});
test("RSVP module enforces validation/rate limit and checks owner access", async () => {
  const store = demoStore(),
    invitations = new InvitationService(),
    rsvp = new RsvpService();
  const card = await invitations.create(store, "owner-a", form);
  const input = { name: "Guest", attendance: "yes", count: 1, message: "" };
  await assert.rejects(
    rsvp.submit(store, card.slug, "127.0.0.1", input),
    (e) => e instanceof HttpError && e.status === 404,
  );
  await invitations.setPublished(store, "owner-a", card.id, true);
  await assert.rejects(
    rsvp.submit(store, card.slug, "127.0.0.1", { ...input, count: 0 }),
    (e) => e instanceof HttpError && e.status === 400,
  );
  for (let i = 0; i < 5; i++)
    await rsvp.submit(store, card.slug, "127.0.0.1", input);
  await assert.rejects(
    rsvp.submit(store, card.slug, "127.0.0.1", input),
    (e) => e instanceof HttpError && e.status === 429,
  );
  assert.equal((await rsvp.list(store, "owner-a", card.id)).length, 5);
  await assert.rejects(
    rsvp.list(store, "owner-b", card.id),
    (e) => e instanceof HttpError && e.status === 404,
  );
});
