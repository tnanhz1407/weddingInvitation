import Link from "next/link";
export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap footer-grid grid gap-8">
        <div>
          <Link href="/" className="wordmark">
            ∞ Mùa <i>Thương</i>
          </Link>
          <p>Gửi yêu thương theo cách của riêng hai bạn.</p>
        </div>
        <div>
          <h3>Sản phẩm</h3>
          <Link href="/templates">Mẫu thiệp cưới</Link>
          <Link href="/#features">Tính năng</Link>
          <Link href="/pricing">Bảng giá</Link>
        </div>
        <div>
          <h3>Không gian của bạn</h3>
          <Link href="/dashboard">Thiệp của tôi</Link>
          <Link href="/editor">Tạo thiệp mới</Link>
          <Link href="/guide">Cẩm nang & hướng dẫn</Link>
        </div>
      </div>
      <div className="wrap copyright">
        © 2026 Mùa Thương · WeddingInvitation
      </div>
    </footer>
  );
}
