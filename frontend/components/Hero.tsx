"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
export default function Hero() {
  const [opening, setOpening] = useState(false);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setOpening(true);
    const timer = setTimeout(() => setOpening(false), 2300);
    return () => clearTimeout(timer);
  }, []);
  function replay() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setOpening(true);
    setTimeout(() => setOpening(false), 2300);
  }
  return (
    <section className={"rose-hero" + (opening ? " opening" : "")} id="top">
      <div className="hero-image" aria-hidden="true" />
      <div className="hero-wash" aria-hidden="true" />
      <div className="wrap hero-content">
        <p className="kicker">
          <span /> THIỆP CƯỚI ONLINE <span />
        </p>
        <h1>
          Hẹn nhau một đời,
          <br /> <em>thương nhau mãi mãi.</em>
        </h1>
        <p>
          Chọn một tấm thiệp thật đẹp, kể câu chuyện của hai bạn và gửi lời mời
          tới người thương chỉ bằng một đường link.
        </p>
        <div className="actions flex flex-wrap items-center">
          <Link className="btn" href="/editor">
            Bắt đầu tạo thiệp →
          </Link>
          <Link className="outline" href="/templates">
            Khám phá mẫu
          </Link>
        </div>
      </div>
      {opening ? (
        <button
          type="button"
          className="hero-control"
          onClick={() => setOpening(false)}
        >
          Bỏ qua »
        </button>
      ) : (
        <button type="button" className="hero-control replay" onClick={replay}>
          ↻ Xem lại khoảnh khắc mở cổng
        </button>
      )}
    </section>
  );
}
