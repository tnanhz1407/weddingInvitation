"use client";
import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import Invitation from "../../../components/Invitation";
import type {
  PublicInvitation as PublicInvitationRecord,
  Attendance,
} from "../../../types/invitation";
import { request, errorMessage } from "../../../lib/api";
export default function PublicInvitation({ slug }: { slug: string }) {
  const [data, setData] = useState<PublicInvitationRecord | null>(null),
    [status, setStatus] = useState("Đang tải thiệp…"),
    [attendance, setAttendance] = useState<Attendance>("yes"),
    [busy, setBusy] = useState(false),
    [sent, setSent] = useState(false);
  useEffect(() => {
    request<PublicInvitationRecord>("/public/" + encodeURIComponent(slug))
      .then((x) => {
        setData(x);
        setStatus("");
      })
      .catch(() =>
        setStatus("Thiệp này chưa được xuất bản hoặc không tồn tại."),
      );
  }, [slug]);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setStatus("");
    const form = new FormData(e.currentTarget);
    try {
      await request("/public/" + encodeURIComponent(slug) + "/rsvp", {
        method: "POST",
        body: {
          name: form.get("name"),
          attendance,
          count: attendance === "no" ? 0 : Number(form.get("count")),
          message: form.get("message"),
        },
      });
      setSent(true);
      setStatus("Cảm ơn bạn đã phản hồi!");
    } catch (e) {
      setStatus(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="public-page">
      {!data ? (
        <section className="panel">
          <h1>{status}</h1>
          <Link href="/">Về trang chủ</Link>
        </section>
      ) : (
        <>
          <Invitation data={data}>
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
          </Invitation>
          <Link className="footer-link" href="/">
            Được tạo với mùa thương
          </Link>
        </>
      )}
    </main>
  );
}
