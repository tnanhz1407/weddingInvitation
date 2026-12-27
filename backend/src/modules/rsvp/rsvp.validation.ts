import type { RsvpInput } from "./rsvp.types.js";
export function parseRsvp(raw: unknown): RsvpInput | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const r = raw as Record<string, unknown>;
  const name = typeof r.name === "string" ? r.name.trim() : "";
  const message = typeof r.message === "string" ? r.message.trim() : "";
  const { attendance, count } = r;
  if (
    !name ||
    name.length > 120 ||
    (attendance !== "yes" && attendance !== "no") ||
    typeof count !== "number" ||
    !Number.isInteger(count) ||
    count < 0 ||
    count > 10 ||
    (attendance === "yes" && count === 0) ||
    (attendance === "no" && count !== 0) ||
    message.length > 500
  )
    return null;
  return { name, attendance, count, message };
}
