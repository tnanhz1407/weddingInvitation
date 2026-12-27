import {
  TEMPLATE_IDS,
  type InvitationFields,
  type TemplateId,
} from "./invitations.types.js";
const keys = [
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
] as const;
const max: Partial<Record<(typeof keys)[number], number>> = {
  message: 2000,
  story: 4000,
  photo_url: 2000,
};
function isTemplate(value: string): value is TemplateId {
  return (TEMPLATE_IDS as readonly string[]).includes(value);
}
function safePhoto(value: string): boolean {
  if (!value) return true;
  if (!value.startsWith("https://")) return false;
  try {
    const u = new URL(value);
    return u.protocol === "https:" && !u.username && !u.password;
  } catch {
    return false;
  }
}
export function parseInvitation(raw: unknown): InvitationFields | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const source = raw as Record<string, unknown>;
  const payload = Object.fromEntries(
    keys.map((k) => [
      k,
      typeof source[k] === "string" ? (source[k] as string).trim() : "",
    ]),
  ) as Record<(typeof keys)[number], string>;
  const { template, date, time, bride, groom, venue, address, photo_url } =
    payload;
  if (
    !isTemplate(template) ||
    !bride ||
    !groom ||
    !venue ||
    !address ||
    !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    !Number.isFinite(Date.parse(date)) ||
    new Date(date).toISOString().slice(0, 10) !== date ||
    !/^([01]\d|2[0-3]):[0-5]\d$/.test(time) ||
    keys.some((k) => payload[k].length > (max[k] ?? 400)) ||
    !safePhoto(photo_url)
  )
    return null;
  return { ...payload, template };
}
