import Link from "next/link";
import Brand from "../../components/Brand";
import Footer from "../../components/Footer";
export default function Guide() {
  return (
    <>
      <Brand />
      <main className="wrap section guide-page">
        <p className="kicker">CẨM NANG CƯỚI</p>
        <h1>Chuẩn bị tấm thiệp của hai bạn</h1>
        <div className="feature-grid grid gap-5">
          {[
            [
              "Chọn mẫu",
              "Chọn mẫu đúng phong cách hôn lễ, có thể đổi tại trình chỉnh sửa.",
            ],
            [
              "Thông tin quan trọng",
              "Kiểm tra tên cô dâu chú rể, địa chỉ, giờ và ngày cưới trước khi xuất bản.",
            ],
            [
              "Ảnh và nội dung",
              "Dùng hình ảnh của hai bạn hoặc hình ảnh được phép sử dụng qua đường dẫn HTTPS.",
            ],
            [
              "Gửi thiệp",
              "Xuất bản rồi sao chép link hoặc mã QR để gửi khách mời.",
            ],
            [
              "Xác nhận tham dự",
              "Theo dõi RSVP trong Thiệp của tôi, cập nhật số lượng khách khi cần.",
            ],
            [
              "Bảo mật",
              "Chỉ chia sẻ thiệp với người bạn muốn mời; ngừng xuất bản khi cần.",
            ],
          ].map(([title, desc]) => (
            <article key={title}>
              <h3>{title}</h3>
              <p>{desc}</p>
            </article>
          ))}
        </div>
        <Link href="/editor" className="btn">
          Tạo thiệp ngay
        </Link>
      </main>
      <Footer />
    </>
  );
}
