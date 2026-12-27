import Link from "next/link";
import Brand from "../../components/Brand";
import Footer from "../../components/Footer";
export default function Pricing() {
  return (
    <>
      <Brand />
      <main className="wrap section centered">
        <p className="kicker">GÓI DỊCH VỤ</p>
        <h1>Tạo thiệp theo cách của bạn</h1>
        <p>
          Giai đoạn thử nghiệm chưa thu phí và chưa tích hợp cổng thanh toán.
        </p>
        <div className="pricing-card panel">
          <p className="eyebrow">TRẢI NGHIỆM</p>
          <h2>Miễn phí</h2>
          <ul>
            <li>Chọn mọi mẫu hiện có</li>
            <li>Chỉnh sửa & xem trước</li>
            <li>Xuất bản đường link và mã QR</li>
            <li>Quản lý phản hồi RSVP</li>
          </ul>
          <Link href="/editor" className="btn">
            Bắt đầu tạo thiệp →
          </Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
