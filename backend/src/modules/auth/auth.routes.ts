import { Router } from "express";
import type { AuthService } from "./auth.service.js";
export function authRouter(service: AuthService) {
  const router = Router();
  router.post("/demo", (_req, res) => {
    const token = service.issueDemoToken();
    if (!token) {
      res.sendStatus(404);
      return;
    }
    res.json({ token });
  });
  return router;
}
