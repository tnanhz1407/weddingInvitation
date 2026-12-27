import express from "express";
import type {
  PublicRepository,
  RepositoryForToken,
  VerifyToken,
} from "./modules/auth/auth.types.js";
import { AuthService } from "./modules/auth/auth.service.js";
import { authRouter } from "./modules/auth/auth.routes.js";
import { createAuthMiddleware } from "./modules/auth/auth.middleware.js";
import { InvitationService } from "./modules/invitations/invitations.service.js";
import {
  invitationsRouter,
  publicInvitationsRouter,
} from "./modules/invitations/invitations.routes.js";
import { RsvpService } from "./modules/rsvp/rsvp.service.js";
import {
  ownerRsvpRouter,
  publicRsvpRouter,
} from "./modules/rsvp/rsvp.routes.js";
import {
  responseHeaders,
  notFoundHandler,
  errorHandler,
} from "./shared/http/http.middleware.js";
import { demoStore } from "./infrastructure/persistence/demo.store.js";
export { demoStore };
export type AppOptions = {
  store: PublicRepository;
  storeForToken?: RepositoryForToken;
  verifyToken?: VerifyToken;
  demo?: boolean;
  origin?: string;
};

export function createApp({
  store,
  storeForToken,
  verifyToken,
  demo = false,
  origin = "http://localhost:3000",
}: AppOptions) {
  // Composition root: one process, one database, independent business modules.
  const app = express();
  const auth = new AuthService({ demo, store, storeForToken, verifyToken });
  const authenticate = createAuthMiddleware(auth);
  const invitations = new InvitationService();
  const rsvp = new RsvpService();
  app.disable("x-powered-by");
  app.use(responseHeaders(origin));
  app.use(express.json({ limit: "32kb" }));
  app.get("/health", (_req, res) => {
    res.json({ ok: true, demo });
  });
  app.use("/auth", authRouter(auth));
  app.use(
    "/invitations",
    ownerRsvpRouter(rsvp, authenticate),
    invitationsRouter(invitations, authenticate),
  );
  app.use(
    "/public",
    publicInvitationsRouter(invitations, store),
    publicRsvpRouter(rsvp, store),
  );
  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
