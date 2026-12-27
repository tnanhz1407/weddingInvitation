import { test } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { QueryClient } from "@tanstack/react-query";
import { createHttpRequester, HttpError } from "../lib/http-client";
import {
  invitationKeys,
  clearPrivateQueries,
} from "../features/invitations/query-keys";

test("Axios sends authorization only for the explicitly scoped private request, and preserves server errors", async () => {
  const received: Array<string | undefined> = [];
  const server = createServer((req, res) => {
    received.push(req.headers.authorization);
    res.setHeader("Content-Type", "application/json");
    if (req.url === "/error") {
      res.statusCode = 404;
      res.end(JSON.stringify({ error: "Không tìm thấy thiệp." }));
      return;
    }
    res.end(JSON.stringify({ ok: true }));
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  assert.ok(address && typeof address === "object");
  const request = createHttpRequester("http://127.0.0.1:" + address.port);
  try {
    assert.deepEqual(await request("/health"), { ok: true });
    assert.deepEqual(
      await request("/invitations", {
        required: true,
        accessToken: "test-opaque-token",
      }),
      { ok: true },
    );
    await assert.rejects(
      request("/invitations", { required: true }),
      (e) => e instanceof HttpError && e.status === 401,
    );
    await assert.rejects(
      request("https://example.invalid/unsafe", {
        required: true,
        accessToken: "test-opaque-token",
      }),
      /relative/i,
    );
    await assert.rejects(
      request("/error"),
      (e) =>
        e instanceof HttpError &&
        e.status === 404 &&
        e.message === "Không tìm thấy thiệp.",
    );
    assert.deepEqual(received, [
      undefined,
      "Bearer test-opaque-token",
      undefined,
    ]);
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
});

test("Axios honors AbortSignal for an obsolete query", async () => {
  let received = false;
  const server = createServer((_req, res) => {
    received = true;
    setTimeout(() => {
      res.end("{}");
    }, 300);
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const a = server.address();
  assert.ok(a && typeof a === "object");
  const request = createHttpRequester("http://127.0.0.1:" + a.port);
  const controller = new AbortController();
  const result = request("/slow", { signal: controller.signal });
  try {
    for (let i = 0; i < 10 && !received; i++)
      await new Promise((r) => setTimeout(r, 10));
    controller.abort();
    await assert.rejects(
      result,
      (e) => e instanceof Error && /cancel|abort/i.test(e.message),
    );
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
});

test("private cache is scoped by session and removed on auth transition without discarding public data", async () => {
  const query = new QueryClient();
  query.setQueryData(invitationKeys.list("account-a"), ["private a"]);
  query.setQueryData(invitationKeys.list("account-b"), ["private b"]);
  query.setQueryData(invitationKeys.public("test-slug"), { name: "public" });
  await clearPrivateQueries(query);
  assert.equal(query.getQueryData(invitationKeys.list("account-a")), undefined);
  assert.equal(query.getQueryData(invitationKeys.list("account-b")), undefined);
  assert.deepEqual(query.getQueryData(invitationKeys.public("test-slug")), {
    name: "public",
  });
  query.clear();
});
