import { test } from "node:test";
import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";
import { createApp, demoStore } from "../src/app.js";
const input = {
  template: "garden",
  bride: "Mai",
  groom: "An",
  date: "2027-03-21",
  time: "11:00",
  venue: "Hà Nội",
  address: "Số 1 Đào Duy Anh",
  message: "Thân mời bạn!",
};
test("invitation lifecycle, access isolation, published public detail and RSVP", async () => {
  const app = createApp({
    store: demoStore(),
    demo: true,
    origin: "http://localhost:3000",
  });
  const server = app.listen(0);
  const url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  const req = (path: string, method = "GET", body?: unknown, token?: string) =>
    fetch(url + path, {
      method,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
  try {
    const token1 = (await (await req("/auth/demo", "POST", {})).json()).token;
    const token2 = (await (await req("/auth/demo", "POST", {})).json()).token;
    assert.equal((await req("/invitations", "POST", input)).status, 401);
    assert.equal(
      (await req("/invitations", "POST", { ...input, bride: "" }, token1))
        .status,
      400,
    );
    const created = await req("/invitations", "POST", input, token1);
    assert.equal(created.status, 201);
    const card = await created.json();
    assert.equal(card.status, "draft");
    assert.equal((await req("/public/" + card.slug)).status, 404);
    assert.equal(
      (
        await req(
          "/invitations/" + card.id,
          "PATCH",
          { ...input, template: "rose" },
          token2,
        )
      ).status,
      404,
    );
    const edited = await (
      await req(
        "/invitations/" + card.id,
        "PATCH",
        { ...input, template: "rose" },
        token1,
      )
    ).json();
    assert.equal(edited.template, "rose");
    assert.equal(edited.bride, "Mai");
    assert.equal(
      (await req("/invitations/" + card.id + "/publish", "POST", {}, token1))
        .status,
      200,
    );
    const publicCard = await (await req("/public/" + card.slug)).json();
    assert.equal(publicCard.groom, "An");
    assert.equal("owner_id" in publicCard, false);
    assert.equal(
      (
        await req("/public/" + card.slug + "/rsvp", "POST", {
          name: "Guest",
          attendance: "yes",
          count: 2,
          message: "Chúc mừng!",
        })
      ).status,
      201,
    );
    assert.equal(
      (
        await req(
          "/invitations/" + card.id + "/rsvps",
          "GET",
          undefined,
          token2,
        )
      ).status,
      404,
    );
    const rsvps = await (
      await req("/invitations/" + card.id + "/rsvps", "GET", undefined, token1)
    ).json();
    assert.equal(rsvps[0].name, "Guest");
    assert.equal(
      (await req("/invitations/" + card.id + "/unpublish", "POST", {}, token1))
        .status,
      200,
    );
    assert.equal((await req("/public/" + card.slug)).status, 404);
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
});

test("extended designs and story/dress code survive publishing with server validation", async () => {
  const app = createApp({ store: demoStore(), demo: true });
  const server = app.listen(0);
  const root = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  const call = (path: string, method = "GET", body?: unknown, token?: string) =>
    fetch(root + path, {
      method,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: "Bearer " + token } : {}),
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
  try {
    const token = (await (await call("/auth/demo", "POST", {})).json()).token;
    for (const template of [
      "pearl",
      "blue",
      "velvet",
      "lotus",
      "minimal",
      "sunset",
    ]) {
      const data = {
        ...input,
        template,
        story: "Một ngày mùa thu.",
        dress_code: "Màu kem",
        photo_url: "https://example.com/wedding.webp",
      };
      const created = await call("/invitations", "POST", data, token);
      assert.equal(created.status, 201, template);
      const card = await created.json();
      assert.equal(card.story, data.story);
      assert.equal(card.dress_code, data.dress_code);
      assert.equal(
        (await call("/invitations/" + card.id + "/publish", "POST", {}, token))
          .status,
        200,
      );
      const publicCard = await (await call("/public/" + card.slug)).json();
      assert.equal(publicCard.story, data.story);
      assert.equal(publicCard.dress_code, data.dress_code);
      assert.equal(publicCard.photo_url, data.photo_url);
      assert.equal("owner_id" in publicCard, false);
    }
    assert.equal(
      (
        await call(
          "/invitations",
          "POST",
          { ...input, story: "x".repeat(4001) },
          token,
        )
      ).status,
      400,
    );
    assert.equal(
      (
        await call(
          "/invitations",
          "POST",
          { ...input, template: "not-a-template" },
          token,
        )
      ).status,
      400,
    );
    assert.equal(
      (
        await call(
          "/invitations",
          "POST",
          { ...input, photo_url: "javascript:alert(1)" },
          token,
        )
      ).status,
      400,
    );
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
});

test("authenticated API operations use a request-scoped data adapter instead of public credentials", async () => {
  const base = demoStore();
  const publicOnly = {
    public: base.public.bind(base),
    addRsvp: base.addRsvp.bind(base),
  };
  const app = createApp({
    store: publicOnly,
    storeForToken: (t: string) => {
      assert.equal(t, "owner-token");
      return base;
    },
    verifyToken: async (t: string) =>
      t === "owner-token" ? "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa" : null,
  });
  const server = app.listen(0);
  try {
    const root = "http://127.0.0.1:" + (server.address() as AddressInfo).port;
    const r = await fetch(root + "/invitations", {
      method: "POST",
      headers: {
        Authorization: "Bearer owner-token",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(input),
    });
    assert.equal(r.status, 201);
    const card = await r.json();
    assert.equal(card.owner_id, "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa");
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
});
