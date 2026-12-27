import { Router, type RequestHandler } from "express";
import { getAuth } from "../auth/auth.middleware.js";
import type { PublicRepository } from "../auth/auth.types.js";
import { HttpError } from "../../shared/http/http-error.js";
import type { RsvpService } from "./rsvp.service.js";
export function ownerRsvpRouter(service: RsvpService, auth: RequestHandler) {
  const router = Router();
  router.get("/:id/rsvps", auth, async (req, res) => {
    const { ownerId, repository } = getAuth(req);
    const id = req.params.id;
    if (typeof id !== "string")
      throw new HttpError(400, "Thông tin thiệp không hợp lệ.");
    res.json(await service.list(repository, ownerId, id));
  });
  return router;
}
export function publicRsvpRouter(service: RsvpService, repo: PublicRepository) {
  const router = Router();
  router.post("/:slug/rsvp", async (req, res) => {
    res
      .status(201)
      .json(
        await service.submit(
          repo,
          req.params.slug,
          req.ip ?? "unknown",
          req.body,
        ),
      );
  });
  return router;
}
