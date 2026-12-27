import type { ReactNode } from "react";
import type { InvitationFields } from "../types/invitation";
import { templates, displayDate } from "../lib/templates";
import Countdown from "./Countdown";
function validPhoto(value: string) {
  try {
    const u = new URL(value);
    return u.protocol === "https:" && !u.username && !u.password;
  } catch {
    return false;
  }
}
export default function Invitation({
  data,
  compact = false,
  preview = false,
  children,
}: {
  data: InvitationFields;
  compact?: boolean;
  preview?: boolean;
  children?: ReactNode;
}) {
  const theme = templates.find((t) => t.id === data.template) || templates[0];
  const custom = validPhoto(data.photo_url);
  return (
    <article className={"invitation " + theme.style + (compact ? " mini" : "")}>
      {(custom || preview) && (
        <div className="invite-cover">
          {custom ? (
            <img
              src={data.photo_url}
              alt="Ảnh cưới của cặp đôi"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className={"portrait-photo portrait-" + theme.photo} />
          )}
          <div className="cover-caption">
            <span>THE WEDDING OF</span>
            <strong>
              {data.groom} &amp; {data.bride}
            </strong>
          </div>
          {!custom && <small className="sample-photo">Ảnh minh họa</small>}
        </div>
      )}
      <div className="ornament" aria-hidden="true">
        {theme.symbol}
      </div>
      <p className="eyebrow">Trân trọng kính mời</p>
      <p className="invitation-caption">LỄ THÀNH HÔN</p>
      <h2>
        {data.groom || "Tên chú rể"}
        <span>&amp;</span>
        {data.bride || "Tên cô dâu"}
      </h2>
      <div className="divider" aria-hidden="true">
        <b></b>✦<b></b>
      </div>
      <p className="date">{displayDate(data.date)}</p>
      {!compact && (
        <>
          <Countdown date={data.date} time={data.time} />
          <div className="invite-details">
            <p className="eyebrow">LỊCH TRÌNH NGÀY VUI</p>
            <p className="time">
              {data.time || "Giờ đón khách"} · {data.venue || "Địa điểm"}
            </p>
            <p className="address">{data.address}</p>
            {data.address && (
              <a
                className="outline"
                target="_blank"
                rel="noreferrer"
                href={
                  "https://www.google.com/maps/search/?api=1&query=" +
                  encodeURIComponent(data.address)
                }
              >
                ⌖ Xem chỉ đường
              </a>
            )}
          </div>
          {data.story && (
            <section className="invite-story">
              <p className="eyebrow">CHUYỆN CỦA CHÚNG MÌNH</p>
              <h3>Yêu và được yêu</h3>
              <p>{data.story}</p>
            </section>
          )}
          <p className="message">
            {data.message ||
              "Rất mong được gặp bạn trong ngày vui của chúng mình."}
          </p>
          {data.dress_code && (
            <p className="dress-code">
              <span>Dress code</span> {data.dress_code}
            </p>
          )}
          {children}
        </>
      )}
      <div className="ornament bottom" aria-hidden="true">
        {theme.symbol}
      </div>
    </article>
  );
}
