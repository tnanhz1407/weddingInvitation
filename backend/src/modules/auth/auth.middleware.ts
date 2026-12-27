import type { Request, RequestHandler } from "express";
import type { AuthContext } from "./auth.types.js";
import type { AuthService } from "./auth.service.js";
import { HttpError } from "../../shared/http/http-error.js";
declare global {
  namespace Express {
    interface Request {
      weddingAuth?: AuthContext;
    }
  }
}
export function createAuthMiddleware(service: AuthService): RequestHandler {
  return async (req, _res, next) => {
    req.weddingAuth = await service.authenticate(req.headers.authorization);
    next();
  };
}
export function getAuth(req: Request): AuthContext {
  if (!req.weddingAuth) throw new HttpError(401, "Vui lòng đăng nhập.");
  return req.weddingAuth;
}
