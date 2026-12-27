"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Brand from "../../components/Brand";
import Invitation from "../../components/Invitation";
import type { InvitationRecord, RsvpRecord } from "../../types/invitation";
import { request, token, logout, errorMessage } from "../../lib/api";
export default function Dashboard() {
  const router = useRouter();
  const [items, setItems] = useState<InvitationRecord[]>([]),
    [notice, setNotice] = useState(""),
    [loading, setLoading] = useState(true),
    [responses, setResponses] = useState<RsvpRecord[] | null>(null);
  useEffect(() => {
    (async () => {
      try {
        if (!(await token())) return router.replace("/login");
        setItems(
          await request<InvitationRecord[]>("/invitations", { required: true }),
        );
      } catch (e) {
        setNotice(errorMessage(e));
      } finally {
        setLoading(false);
      }
    })();
  }, [router]);
  async function show(id: string) {
    try {
      setResponses(
        await request<RsvpRecord[]>("/invitations/" + id + "/rsvps", {
          required: true,
        }),
      );
    } catch (e) {
      setNotice(errorMessage(e));
    }
  }
  return (
    <>
      <Brand />
      <main className="wrap section">
        <div className="toolbar flex flex-wrap items-center">
          <div>
            <p className="eyebrow">KHÔNG GIAN CỦA BẠN</p>
            <h1>Thiệp của tôi</h1>
          </div>
          <Link className="btn" href="/editor">
            + Tạo thiệp
          </Link>
          <button
            className="outline"
            onClick={async () => {
              await logout();
              router.push("/login");
            }}
          >
            Đăng xuất
          </button>
        </div>
        {loading ? (
          <p>Đang tải…</p>
        ) : !items.length ? (
          <div className="panel empty">
            <h2>Chưa có thiệp nào</h2>
            <p>Hãy tạo lời mời đầu tiên cho ngày vui của bạn.</p>
            <Link className="btn" href="/editor">
              Tạo thiệp
            </Link>
          </div>
        ) : (
          <div className="template-grid">
            {items.map((item) => (
              <article key={item.id} className="template-card">
                <Invitation data={item} compact />
                <div className="template-info">
                  <div>
                    <h3>
                      {item.groom} &amp; {item.bride}
                    </h3>
                    <p>
                      {item.status === "published" ? "Đã xuất bản" : "Bản nháp"}
                    </p>
                  </div>
                </div>
                <div className="card-actions">
                  <Link className="outline" href={"/editor?id=" + item.id}>
                    Chỉnh sửa
                  </Link>
                  {item.status === "published" && (
                    <Link href={"/i/" + item.slug} className="outline">
                      Xem link
                    </Link>
                  )}
                  <button className="outline" onClick={() => show(item.id)}>
                    RSVP
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
        {responses && (
          <section className="panel section">
            <h2>Phản hồi tham dự ({responses.length})</h2>
            {!responses.length ? (
              <p>Chưa có phản hồi.</p>
            ) : (
              <ul>
                {responses.map((r) => (
                  <li key={r.id}>
                    <strong>{r.name}</strong> ·{" "}
                    {r.attendance === "yes"
                      ? "Tham dự (" + r.count + ")"
                      : "Không tham dự"}{" "}
                    · {r.message}
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}
        <p role="status" className="notice">
          {notice}
        </p>
      </main>
    </>
  );
}
