export class HttpError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "HttpError";
  }
}
export const invitationNotFound = () =>
  new HttpError(404, "Không tìm thấy thiệp.");
