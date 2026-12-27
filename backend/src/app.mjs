import express from "express";
import { randomUUID, randomBytes } from "node:crypto";
const safeTemplates = [
  "garden",
  "rose",
  "classic",
  "pearl",
  "blue",
  "velvet",
  "lotus",
  "minimal",
  "sunset",
];
const fields = [
  "template",
  "bride",
  "groom",
  "date",
  "time",
  "venue",
  "address",
  "message",
  "story",
  "dress_code",
  "photo_url",
];
const publicFields = ["slug", "status", ...fields];
function pick(record, keys) {
  return Object.fromEntries(keys.map((k) => [k, record[k]]));
}
function safePhoto(value) {
  if (!value) return true;
  if (!value.startsWith("https://")) return false;
  try {
    const u = new URL(value);
    return u.protocol === "https:" && !u.username && !u.password;
  } catch {
    return false;
  }
}
function validate(raw = {}) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const payload = Object.fromEntries(
    fields.map((k) => [k, typeof raw[k] === "string" ? raw[k].trim() : ""]),
  );
  if (
    !safeTemplates.includes(payload.template) ||
    !payload.bride ||
    !payload.groom ||
    !payload.venue ||
    !payload.address ||
    !/^\d{4}-\d{2}-\d{2}$/.test(payload.date) ||
    !Number.isFinite(Date.parse(payload.date)) ||
    new Date(payload.date).toISOString().slice(0, 10) !== payload.date ||
    !/^([01]\d|2[0-3]):[0-5]\d$/.test(payload.time) ||
    fields.some(
      (k) =>
        payload[k].length >
        ({ message: 2000, story: 4000, photo_url: 2000 }[k] || 400),
    ) ||
    !safePhoto(payload.photo_url)
  )
    return null;
  return payload;
}
export function demoStore() {
  const rows = new Map(),
    responses = new Map();
  return {
    async list(owner) {
      return [...rows.values()]
        .filter((x) => x.owner_id === owner)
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
      const row = await this.owned(id, owner);
      if (!row) return null;
      const next = { ...row, ...patch };
      rows.set(id, next);
      return next;
    },
    async public(slug) {
      return (
        [...rows.values()].find(
          (r) => r.slug === slug && r.status === "published",
        ) || null
      );
    },
    async addRsvp(record) {
      const list = responses.get(record.invitation_id) || [];
      list.push(record);
      responses.set(record.invitation_id, list);
      return record;
    },
    async rsvps(id) {
      return responses.get(id) || [];
    },
  };
}
export function createApp({
  store,
  storeForToken,
  verifyToken,
  demo = false,
  origin = "http://localhost:3000",
}) {
  const app = express(),
    tokens = new Map(),
    rate = new Map();
  app.disable("x-powered-by");
  app.use((req, res, next) => {
    res.set("Cache-Control", "no-store");
    res.set("X-Content-Type-Options", "nosniff");
    if (req.headers.origin === origin) {
      res.set("Access-Control-Allow-Origin", origin);
      res.set("Vary", "Origin");
      res.set("Access-Control-Allow-Methods", "GET,POST,PATCH,OPTIONS");
      res.set("Access-Control-Allow-Headers", "Content-Type,Authorization");
    }
    if (req.method === "OPTIONS") return res.sendStatus(204);
    next();
  });
  app.use(express.json({ limit: "32kb" }));
  app.get("/health", (_, res) => res.json({ ok: true, demo }));
  app.post("/auth/demo", (req, res) => {
    if (!demo) return res.sendStatus(404);
    const token = randomBytes(32).toString("hex");
    tokens.set(token, randomUUID());
    res.json({ token });
  });
  const auth = async (req, res, next) => {
    const match = req.headers.authorization?.match(/^Bearer ([^\s]+)$/i);
    if (!match) return res.status(401).json({ error: "Vui lòng đăng nhập." });
    const id = demo ? tokens.get(match[1]) : await verifyToken(match[1]);
    if (!id) return res.status(401).json({ error: "Phiên không hợp lệ." });
    req.owner = id;
    req.store = storeForToken && !demo ? storeForToken(match[1]) : store;
    next();
  };
  const notFound = (res) =>
    res.status(404).json({ error: "Không tìm thấy thiệp." });
  app.get("/invitations", auth, async (req, res) =>
    res.json(await req.store.list(req.owner)),
  );
  app.post("/invitations", auth, async (req, res) => {
    const data = validate(req.body);
    if (!data)
      return res
        .status(400)
        .json({ error: "Vui lòng kiểm tra thông tin bắt buộc." });
    const id = randomUUID();
    res
      .status(201)
      .json(
        await req.store.create({
          ...data,
          id,
          owner_id: req.owner,
          slug: randomBytes(12).toString("hex"),
          status: "draft",
          created_at: new Date().toISOString(),
        }),
      );
  });
  app.get("/invitations/:id", auth, async (req, res) => {
    const row = await req.store.owned(req.params.id, req.owner);
    return row ? res.json(row) : notFound(res);
  });
  app.patch("/invitations/:id", auth, async (req, res) => {
    const data = validate(req.body);
    if (!data)
      return res.status(400).json({ error: "Thông tin thiệp không hợp lệ." });
    const row = await req.store.update(req.params.id, req.owner, data);
    return row ? res.json(row) : notFound(res);
  });
  for (const [path, status] of [
    ["publish", "published"],
    ["unpublish", "draft"],
  ])
    app.post("/invitations/:id/" + path, auth, async (req, res) => {
      const row = await req.store.update(req.params.id, req.owner, { status });
      return row ? res.json(row) : notFound(res);
    });
  app.get("/public/:slug", async (req, res) => {
    const row = await store.public(req.params.slug);
    return row ? res.json(pick(row, publicFields)) : notFound(res);
  });
  app.post("/public/:slug/rsvp", async (req, res) => {
    const row = await store.public(req.params.slug);
    if (!row) return notFound(res);
    const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";
    const attendance = req.body?.attendance,
      count = req.body?.count,
      message =
        typeof req.body?.message === "string" ? req.body.message.trim() : "";
    if (
      !name ||
      name.length > 120 ||
      !["yes", "no"].includes(attendance) ||
      !Number.isInteger(count) ||
      count < 0 ||
      count > 10 ||
      (attendance === "yes" && count === 0) ||
      (attendance === "no" && count !== 0) ||
      message.length > 500
    )
      return res.status(400).json({ error: "Vui lòng kiểm tra phản hồi." });
    const key = req.ip + "|" + req.params.slug,
      now = Date.now();
    for (const [k, v] of rate) if (now - v.at > 60_000) rate.delete(k);
    const prior = rate.get(key);
    if (prior && prior.n >= 5)
      return res.status(429).json({ error: "Vui lòng thử lại sau." });
    rate.set(key, { at: now, n: (prior?.n || 0) + 1 });
    await store.addRsvp(
      {
        id: randomUUID(),
        invitation_id: row.id,
        name,
        attendance,
        count,
        message,
        created_at: new Date().toISOString(),
      },
      req.params.slug,
    );
    res.status(201).json({ ok: true });
  });
  app.get("/invitations/:id/rsvps", auth, async (req, res) => {
    if (!(await req.store.owned(req.params.id, req.owner)))
      return notFound(res);
    res.json(await req.store.rsvps(req.params.id));
  });
  app.use((req, res) => res.status(404).json({ error: "Không tìm thấy." }));
  app.use((err, req, res, next) => {
    console.error(err?.message || "Server error");
    if (!res.headersSent)
      res
        .status([400, 404, 429].includes(err.status) ? err.status : 500)
        .json({ error: "Không thể xử lý yêu cầu." });
  });
  return app;
}
