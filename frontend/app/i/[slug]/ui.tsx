"use client";
import { useState, type FormEvent } from "react";
import Link from "next/link";
import Invitation from "../../../components/Invitation";
import InvitationExperience from "../../../components/InvitationExperience";
import type { Attendance } from "../../../types/invitation";
import { errorMessage, HttpError } from "../../../lib/api";
import {
  usePublicInvitationQuery,
  useSubmitRsvpMutation,
} from "../../../features/invitations/invitations.queries";
export default function PublicInvitation({ slug }: { slug: string }) {
  const invitation = usePublicInvitationQuery(slug);
  const submission = useSubmitRsvpMutation(slug);
  const data = invitation.isError ? null : invitation.data;
  const [status, setStatus] = useState("");
  const [attendance, setAttendance] = useState<Attendance>("yes");
  const [sent, setSent] = useState(false);
  const busy = submission.isPending;
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("");
    const form = new FormData(e.currentTarget);
    try {
      await submission.mutateAsync({
        name: String(form.get("name") ?? ""),
        attendance,
        count: attendance === "no" ? 0 : Number(form.get("count")),
        message: String(form.get("message") ?? ""),
      });
      setSent(true);
      setStatus("Cảm ơn bạn đã phản hồi!");
    } catch (e) {
      setStatus(errorMessage(e));
    }
  }
  const pageStatus = invitation.isPending
    ? "Đang tải thiệp…"
    : invitation.isError
      ? invitation.error instanceof HttpError && invitation.error.status === 404
        ? "Thiệp này chưa được xuất bản hoặc không tồn tại."
        : errorMessage(invitation.error)
      : "Không tìm thấy thiệp.";
  return (
    <main className="public-page">
      {!data ? (
        <section className="panel">
          <h1>{pageStatus}</h1>
          {invitation.isError && (
            <button
              className="outline"
              onClick={() => void invitation.refetch()}
            >
              Thử lại
            </button>
          )}
          <Link href="/">Về trang chủ</Link>
        </section>
      ) : (
        <>
          <InvitationExperience key={slug} data={data}><Invitation data={data}>
            <section className="rsvp">
              <h3>Xác nhận tham dự</h3>
              {!sent && (
                <form action={"/i/" + slug} method="POST" onSubmit={submit}>
                  <label>
                    Họ và tên *
                    <input
                      required
                      name="name"
                      autoComplete="name"
                      maxLength={120}
                    />
                  </label>
                  <fieldset>
                    <legend>Bạn sẽ tham dự chứ?</legend>
                    <label className="radio-option">
                      <input
                        type="radio"
                        name="attendance"
                        value="yes"
                        checked={attendance === "yes"}
                        onChange={() => setAttendance("yes")}
                      />
                      Có, mình sẽ đến
                    </label>
                    <label className="radio-option">
                      <input
                        type="radio"
                        name="attendance"
                        value="no"
                        checked={attendance === "no"}
                        onChange={() => setAttendance("no")}
                      />
                      Rất tiếc, mình không thể tham dự
                    </label>
                  </fieldset>
                  {attendance === "yes" && (
                    <label>
                      Số người tham dự
                      <input
                        type="number"
                        name="count"
                        min={1}
                        max={10}
                        required
                        defaultValue={1}
                      />
                    </label>
                  )}
                  <label>
                    Lời chúc
                    <textarea name="message" maxLength={500} rows={3} />
                  </label>
                  <button type="submit" className="btn" disabled={busy}>
                    {busy ? "Đang gửi…" : "Gửi phản hồi"}
                  </button>
                </form>
              )}
              <p role="status">{status}</p>
            </section>
          </Invitation></InvitationExperience>
          <Link className="footer-link" href="/">
            Được tạo với mùa thương
          </Link>
        </>
      )}
    </main>
  );
}
