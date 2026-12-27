import { randomBytes, randomUUID } from "node:crypto";
import { HttpError } from "../../shared/http/http-error.js";
import type {
  AuthContext,
  OwnerRepository,
  PublicRepository,
  RepositoryForToken,
  VerifyToken,
} from "./auth.types.js";

type AuthConfig = {
  demo: boolean;
  store: PublicRepository;
  storeForToken?: RepositoryForToken;
  verifyToken?: VerifyToken;
};
function isOwnerRepository(
  repo: PublicRepository | OwnerRepository,
): repo is OwnerRepository {
  return (
    "list" in repo &&
    "owned" in repo &&
    "create" in repo &&
    "update" in repo &&
    "rsvps" in repo
  );
}
export class AuthService {
  private readonly tokens = new Map<string, string>();
  constructor(private readonly config: AuthConfig) {}
  issueDemoToken(): string | null {
    if (!this.config.demo) return null;
    const value = randomBytes(32).toString("hex");
    this.tokens.set(value, randomUUID());
    return value;
  }
  async authenticate(header: string | undefined): Promise<AuthContext> {
    const match = header?.match(/^Bearer ([^\s]+)$/i);
    if (!match) throw new HttpError(401, "Vui lòng đăng nhập.");
    const token = match[1];
    const ownerId = this.config.demo
      ? this.tokens.get(token)
      : await this.config.verifyToken?.(token);
    if (!ownerId) throw new HttpError(401, "Phiên không hợp lệ.");
    const repo =
      !this.config.demo && this.config.storeForToken
        ? this.config.storeForToken(token)
        : this.config.store;
    if (!isOwnerRepository(repo))
      throw new Error("Authenticated repository is not configured");
    return { ownerId, repository: repo };
  }
}
