import { Router, type RequestHandler } from "express";
import { getAuth } from "../auth/auth.middleware.js";
import type { PublishedInvitationRepository } from "./invitations.repository.js";
import type { InvitationService } from "./invitations.service.js";

export function invitationsRouter(
  service: InvitationService,
  auth: RequestHandler,
) {
  const router = Router();
  router.use(auth);
  router.get("/", async (req, res) => {
    const { ownerId, repository } = getAuth(req);
    res.json(await service.list(repository, ownerId));
  });
  router.post("/", async (req, res) => {
    const { ownerId, repository } = getAuth(req);
    res.status(201).json(await service.create(repository, ownerId, req.body));
  });
  router.get("/:id", async (req, res) => {
    const { ownerId, repository } = getAuth(req);
    res.json(await service.detail(repository, ownerId, req.params.id));
  });
  router.patch("/:id", async (req, res) => {
    const { ownerId, repository } = getAuth(req);
    res.json(
      await service.update(repository, ownerId, req.params.id, req.body),
    );
  });
  router.post("/:id/publish", async (req, res) => {
    const { ownerId, repository } = getAuth(req);
    res.json(
      await service.setPublished(repository, ownerId, req.params.id, true),
    );
  });
  router.post("/:id/unpublish", async (req, res) => {
    const { ownerId, repository } = getAuth(req);
    res.json(
      await service.setPublished(repository, ownerId, req.params.id, false),
    );
  });
  return router;
}
export function publicInvitationsRouter(
  service: InvitationService,
  repo: PublishedInvitationRepository,
) {
  const router = Router();
  router.get("/:slug", async (req, res) => {
    res.json(await service.publicDetail(repo, req.params.slug));
  });
  return router;
}
