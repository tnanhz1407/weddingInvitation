"use client";
import { createHttpRequester } from "./http-client";
export { errorMessage, HttpError } from "./http-client";

export const apiBase =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
export const request = createHttpRequester(apiBase);
