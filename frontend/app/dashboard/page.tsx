"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Brand from "../../components/Brand";
import Invitation from "../../components/Invitation";
import { errorMessage } from "../../lib/api";
import {
  useAuthSession,
  type AuthSession,
} from "../../features/auth/auth-provider";
import {
  useInvitationsQuery,
  useRsvpsQuery,
} from "../../features/invitations/invitations.queries";
export default function Dashboard() {
  const router = useRouter();
  const { ready, session } = useAuthSession();
  useEffect(() => {
    if (ready && !session) router.replace("/login");
  }, [ready, session, router]);
  if (!ready || !session)
    return (
      <>
        <Brand />
        <main className="wrap section">
          <p>Đang tải…</p>
        </main>
      </>
    );
  return <DashboardContent key={session.scope} session={session} />;
}
function DashboardContent({ session }: { session: AuthSession }) {
  const router = useRouter();
  const { logout } = useAuthSession();
  const [notice, setNotice] = useState("");
  const [selected, setSelected] = useState<string>();
  const invitations = useInvitationsQuery(session);
  const rsvps = useRsvpsQuery(session, selected);
  const items = invitations.data ?? [];
  const responses = rsvps.isSuccess ? rsvps.data : null;
  const loading = invitations.isPending;
  const show = (id: string) => setSelected(id);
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
              try {
                await logout();
                router.push("/login");
              } catch (e) {
                setNotice(errorMessage(e));
              }
            }}
          >
            Đăng xuất
          </button>
        </div>
        {loading ? (
          <p>Đang tải…</p>
        ) : invitations.isError ? (
          <div className="panel">
            <p role="alert">{errorMessage(invitations.error)}</p>
            <button
              type="button"
              className="outline"
              onClick={() => void invitations.refetch()}
            >
              Thử lại
            </button>
          </div>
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
        {selected && rsvps.isPending && <p role="status">Đang tải phản hồi…</p>}
        {selected && rsvps.isError && (
          <p role="alert">{errorMessage(rsvps.error)}</p>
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
