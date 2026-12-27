"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import Brand from "../../components/Brand";
import Invitation from "../../components/Invitation";
import type {
  InvitationFields,
  InvitationRecord,
} from "../../types/invitation";
import { templates, sample, isTemplateId } from "../../lib/templates";
import { errorMessage } from "../../lib/api";
import {
  useAuthSession,
  type AuthSession,
} from "../../features/auth/auth-provider";
import {
  useInvitationQuery,
  useSaveInvitationMutation,
  usePublicationMutation,
} from "../../features/invitations/invitations.queries";
const initial = (template?: string): InvitationFields => ({
  ...sample,
  template: isTemplateId(template) ? template : "garden",
});
const groups: [
  string,
  [Exclude<keyof InvitationFields, "template">, string, string][],
][] = [
  [
    "Thông tin cặp đôi",
    [
      ["groom", "Tên chú rể", "text"],
      ["bride", "Tên cô dâu", "text"],
    ],
  ],
  [
    "Thời gian & địa điểm",
    [
      ["date", "Ngày cưới", "date"],
      ["time", "Giờ đón khách", "time"],
      ["venue", "Tên địa điểm", "text"],
      ["address", "Địa chỉ", "text"],
    ],
  ],
];
function readLocalDraft(): Partial<InvitationFields> | null {
  try {
    const raw = sessionStorage.getItem("wedding_pending_draft");
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return null;
    const draft: Partial<InvitationFields> = {};
    for (const k of [
      "bride",
      "groom",
      "date",
      "time",
      "venue",
      "address",
      "message",
      "story",
      "dress_code",
      "photo_url",
    ] as const) {
      if (
        k in parsed &&
        typeof (parsed as Record<string, unknown>)[k] === "string"
      )
        draft[k] = (parsed as Record<string, string>)[k];
    }
    if ("template" in parsed && isTemplateId(parsed.template))
      draft.template = parsed.template;
    return draft;
  } catch {
    return null;
  }
}
export default function Editor(props: {
  initialTemplate?: string;
  id?: string;
}) {
  const { ready, session } = useAuthSession();
  return (
    <EditorContent
      key={
        (session?.scope ?? "guest") +
        "|" +
        (props.id ?? "") +
        "|" +
        (props.initialTemplate ?? "")
      }
      {...props}
      ready={ready}
      session={session}
    />
  );
}
function EditorContent({
  initialTemplate,
  id,
  ready,
  session,
}: {
  initialTemplate?: string;
  id?: string;
  ready: boolean;
  session: AuthSession | null;
}) {
  const [data, setData] = useState(initial(initialTemplate));
  const [record, setRecord] = useState<InvitationRecord | null>(null);
  const [view, setView] = useState<"edit" | "preview">("edit");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const signed = ready ? !!session : null;
  const [qr, setQr] = useState("");
  const [link, setLink] = useState("");
  const detail = useInvitationQuery(session, id);
  const saveMutation = useSaveInvitationMutation(session);
  const publicationMutation = usePublicationMutation(session);
  // Initialize once when opening an existing invitation. Background cache
  // refreshes must not overwrite unsaved edits.
  useEffect(() => {
    if (detail.data && !record) {
      setData(detail.data);
      setRecord(detail.data);
    }
  }, [detail.data, record]);
  useEffect(() => {
    if (id || !session) return;
    const draft = readLocalDraft();
    if (draft) {
      setData((d) => ({ ...d, ...draft }));
      sessionStorage.removeItem("wedding_pending_draft");
    }
  }, [id, session]);
  useEffect(() => {
    if (record?.status === "published") {
      const url = window.location.origin + "/i/" + record.slug;
      setLink(url);
      QRCode.toDataURL(url, { width: 220, margin: 1 })
        .then(setQr)
        .catch(() => setQr(""));
    } else {
      setLink("");
      setQr("");
    }
  }, [record]);
  const change = <K extends keyof InvitationFields>(
    key: K,
    value: InvitationFields[K],
  ) => setData((d) => ({ ...d, [key]: value }));
  async function save(publish = false) {
    if (busy || !session || (id && !record)) return;
    setBusy(true);
    setNotice("");
    try {
      let r = await saveMutation.mutateAsync({ id: record?.id, data });
      // Preserve the newly allocated ID before a separate publish call:
      // a failed publish should not create a second invitation on retry.
      setRecord(r);
      if (publish) {
        r = await publicationMutation.mutateAsync({
          id: r.id,
          published: true,
        });
        setRecord(r);
      }
      setNotice(publish ? "Thiệp đã xuất bản!" : "Đã lưu thiệp.");
    } catch (e) {
      setNotice(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }
  const pending = () => {
    try {
      if (!id)
        sessionStorage.setItem("wedding_pending_draft", JSON.stringify(data));
    } catch {}
  };
  return (
    <>
      <Brand />
      <main className="wrap editor-page">
        <div className="editor-intro">
          <p className="kicker">KHÔNG GIAN CỦA HAI BẠN</p>
          <h1>Hoàn thiện tấm thiệp</h1>
          <p>Chọn mẫu, thêm thông tin và xem trước ngay bên cạnh.</p>
        </div>
        <nav
          className="editor-nav flex flex-wrap"
          aria-label="Các phần của thiệp"
        >
          <a href="#design">01 · Mẫu</a>
          <a href="#details">02 · Nội dung</a>
          <a href="#publish">03 · Xuất bản</a>
        </nav>
        <div className="editor-mobile-switch" aria-label="Chế độ trình sửa"><button type="button" aria-pressed={view==="edit"} data-editor-view="edit" onClick={()=>setView("edit")}>✎ Chỉnh nội dung</button><button type="button" aria-pressed={view==="preview"} data-editor-view="preview" onClick={()=>setView("preview")}>◇ Xem thiệp</button></div>
        <div className="editor-grid" data-editor-mode={view}>
          <section className="panel editor-panel">
            <form
              action="/editor"
              method="POST"
              onSubmit={(e) => {
                e.preventDefault();
                save(
                  (
                    (e.nativeEvent as SubmitEvent)
                      .submitter as HTMLButtonElement | null
                  )?.value === "publish",
                );
              }}
            >
              <fieldset id="design">
                <legend>01 · Chọn phong cách</legend>
                <div className="radio-grid">
                  {templates.map((t) => (
                    <label
                      key={t.id}
                      className={"radio-option template-option " + t.style}
                    >
                      <input
                        type="radio"
                        name="template"
                        value={t.id}
                        checked={data.template === t.id}
                        onChange={() => change("template", t.id)}
                      />
                      <span>{t.name}</span>
                    </label>
                  ))}
                </div>
                <Link href="/templates" className="text-link">
                  Xem toàn bộ kho mẫu
                </Link>
              </fieldset>
              <div id="details" />
              {groups.map(([title, controls], idx) => (
                <fieldset key={title}>
                  <legend>
                    {idx + 2 < 10 ? "0" : ""}
                    {idx + 2} · {title}
                  </legend>
                  <div className="field-grid grid">
                    {controls.map(([key, label, type]) => (
                      <div className="field" key={key}>
                        <label htmlFor={key}>
                          {label} <span aria-hidden="true">*</span>
                        </label>
                        <input
                          id={key}
                          type={type}
                          name={key}
                          required
                          maxLength={400}
                          value={data[key] || ""}
                          onChange={(e) => change(key, e.target.value)}
                        />
                      </div>
                    ))}
                  </div>
                </fieldset>
              ))}
              <fieldset>
                <legend>04 · Câu chuyện và ảnh</legend>
                <label htmlFor="story">Chuyện tình yêu của hai bạn</label>
                <textarea
                  id="story"
                  name="story"
                  rows={4}
                  maxLength={4000}
                  value={data.story || ""}
                  onChange={(e) => change("story", e.target.value)}
                />
                <label htmlFor="photo_url">
                  Đường dẫn ảnh cưới (HTTPS, tùy chọn)
                </label>
                <input
                  id="photo_url"
                  name="photo_url"
                  type="url"
                  pattern="https://.+"
                  maxLength={2000}
                  value={data.photo_url || ""}
                  onChange={(e) => change("photo_url", e.target.value)}
                  placeholder="https://…"
                />
                <small>
                  Ảnh của hai bạn hoặc ảnh được phép dùng; để trống nếu chưa có
                  ảnh. URL cần truy cập được công khai khi xuất bản.
                </small>
                <label htmlFor="message">Lời mời</label>
                <textarea
                  id="message"
                  name="message"
                  rows={4}
                  maxLength={2000}
                  value={data.message || ""}
                  onChange={(e) => change("message", e.target.value)}
                />
                <label htmlFor="dress_code">Trang phục gợi ý</label>
                <input
                  id="dress_code"
                  name="dress_code"
                  maxLength={400}
                  value={data.dress_code || ""}
                  onChange={(e) => change("dress_code", e.target.value)}
                />
              </fieldset>
              <div id="publish" className="editor-publish">
                <h3>05 · Lưu và xuất bản</h3>
                {signed === false ? (
                  <Link
                    className="btn"
                    href={
                      "/login?next=" +
                      encodeURIComponent("/editor" + (id ? "?id=" + id : ""))
                    }
                    onClick={pending}
                  >
                    Đăng nhập để lưu thiệp →
                  </Link>
                ) : (
                  <div className="actions flex flex-wrap items-center">
                    <button
                      className="outline"
                      type="submit"
                      value="draft"
                      disabled={busy || signed === null || (!!id && !record)}
                    >
                      Lưu bản nháp
                    </button>
                    <button
                      className="btn"
                      type="submit"
                      value="publish"
                      disabled={busy || signed === null || (!!id && !record)}
                    >
                      Xuất bản ↗
                    </button>
                  </div>
                )}
              </div>
            </form>
            <p role="status" className="notice">
              {detail.isError
                ? errorMessage(detail.error)
                : id && detail.isPending && session
                  ? "Đang tải thiệp…"
                  : notice}
            </p>
            {link && (
              <div className="share">
                <h3>Link thiệp cưới</h3>
                <a href={link} target="_blank" rel="noreferrer">
                  {link}
                </a>
                {qr && (
                  <img src={qr} width="220" height="220" alt="Mã QR mở thiệp" />
                )}
                <button
                  type="button"
                  className="outline"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(link);
                      setNotice("Đã sao chép link!");
                    } catch {
                      setNotice("Anh có thể sao chép đường dẫn thủ công.");
                    }
                  }}
                >
                  Sao chép link
                </button>
                <button
                  type="button"
                  className="text-link"
                  disabled={publicationMutation.isPending || busy}
                  onClick={async () => {
                    try {
                      if (!record) return;
                      setRecord(
                        await publicationMutation.mutateAsync({
                          id: record.id,
                          published: false,
                        }),
                      );
                      setNotice("Đã ngừng xuất bản.");
                    } catch (e) {
                      setNotice(errorMessage(e));
                    }
                  }}
                >
                  Ngừng xuất bản
                </button>
              </div>
            )}
          </section>
          <aside className="preview">
            <div className="preview-label">
              XEM TRƯỚC · {templates.find((t) => t.id === data.template)?.name}
            </div>
            <Invitation data={data} preview />
          </aside>
        </div>
      </main>
    </>
  );
}
