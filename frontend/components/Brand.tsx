import Link from "next/link";
export default function Brand() {
  return (
    <header className="site-header">
      <div className="nav-inner flex flex-wrap items-center">
        <Link
          className="wordmark"
          aria-label="Mùa Thương về trang chủ"
          href="/"
        >
          <span className="brand-mark" aria-hidden="true">
            ∞
          </span>{" "}
          Mùa <i>Thương</i>
        </Link>
        <Link className="occasion-pill" href="/templates">
          ♡ Thiệp cưới
        </Link>
        <nav aria-label="Điều hướng chính">
          <Link href="/templates">Mẫu thiệp</Link>
          <Link href="/#features">Tính năng</Link>
          <Link href="/#howItWorks">Cách tạo</Link>
          <Link href="/pricing">Bảng giá</Link>
          <Link href="/guide">Cẩm nang cưới</Link>
        </nav>
        <div className="nav-account flex items-center">
          <Link href="/login">Đăng nhập</Link>
          <Link className="btn small" href="/editor">
            Tạo thiệp <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
