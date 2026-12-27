import type { RequestHandler, ErrorRequestHandler } from "express";
import { HttpError } from "./http-error.js";
export function responseHeaders(origin: string): RequestHandler {
  return (req, res, next) => {
    res.set("Cache-Control", "no-store");
    res.set("X-Content-Type-Options", "nosniff");
    if (req.headers.origin === origin) {
      res.set("Access-Control-Allow-Origin", origin);
      res.set("Vary", "Origin");
      res.set("Access-Control-Allow-Methods", "GET,POST,PATCH,OPTIONS");
      res.set("Access-Control-Allow-Headers", "Content-Type,Authorization");
    }
    if (req.method === "OPTIONS") {
      res.sendStatus(204);
      return;
    }
    next();
  };
}
export const notFoundHandler: RequestHandler = (_req, res) => {
  res.status(404).json({ error: "Không tìm thấy." });
};
export const errorHandler: ErrorRequestHandler = (
  error: unknown,
  _req,
  res,
  next,
) => {
  if (res.headersSent) {
    next(error);
    return;
  }
  if (error instanceof HttpError) {
    res.status(error.status).json({ error: error.message });
    return;
  }
  const nativeStatus =
    typeof error === "object" && error !== null && "status" in error
      ? error.status
      : undefined;
  if (nativeStatus === 400 || nativeStatus === 413) {
    res
      .status(nativeStatus)
      .json({
        error:
          nativeStatus === 413
            ? "Dữ liệu gửi lên quá lớn."
            : "Không thể xử lý yêu cầu.",
      });
    return;
  }
  // Do not log arbitrary backend bodies or bearer tokens.
  console.error(
    "Request failed",
    error instanceof Error ? error.name : "UnknownError",
  );
  res.status(500).json({ error: "Không thể xử lý yêu cầu." });
};
