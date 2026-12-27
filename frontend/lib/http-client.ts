import axios from "axios";

export class HttpError extends Error {
  constructor(
    message: string,
    public readonly status?: number,
  ) {
    super(message);
    this.name = "HttpError";
  }
}

export interface RequestOptions {
  method?: "GET" | "POST" | "PATCH";
  body?: unknown;
  required?: boolean;
  accessToken?: string | null;
  signal?: AbortSignal;
}

// A single Axios instance per base URL. Credentials are passed explicitly
// from the query's current auth scope, never installed as global defaults.
export function createHttpRequester(baseURL: string) {
  const client = axios.create({
    baseURL,
    timeout: 15000,
    headers: { Accept: "application/json" },
  });
  return async function request<T = unknown>(
    path: string,
    {
      method = "GET",
      body,
      required = false,
      accessToken,
      signal,
    }: RequestOptions = {},
  ): Promise<T> {
    if (!/^\/(?!\/)/.test(path) || path.includes("\\")) {
      throw new Error("Only relative API paths are allowed.");
    }
    if (required && !accessToken)
      throw new HttpError("Vui lòng đăng nhập.", 401);
    try {
      const result = await client.request<T>({
        url: path,
        method,
        data: body,
        signal,
        headers:
          required && accessToken
            ? { Authorization: "Bearer " + accessToken }
            : undefined,
      });
      return result.data;
    } catch (error) {
      if (axios.isCancel(error)) throw error;
      if (axios.isAxiosError(error)) {
        const data: unknown = error.response?.data;
        const message =
          typeof data === "object" &&
          data !== null &&
          "error" in data &&
          typeof data.error === "string"
            ? data.error
            : error.code === "ECONNABORTED"
              ? "Kết nối quá thời gian. Vui lòng thử lại."
              : "Không thể thực hiện yêu cầu. Vui lòng thử lại.";
        throw new HttpError(message, error.response?.status);
      }
      throw error;
    }
  };
}

export function errorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "Không thể thực hiện yêu cầu. Vui lòng thử lại.";
}
