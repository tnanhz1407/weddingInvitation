import Link from "next/link";
import Brand from "../components/Brand";
import Footer from "../components/Footer";
import Hero from "../components/Hero";
import TemplateCards from "../components/TemplateCards";
import { templates } from "../lib/templates";
const steps = [
  [
    "01",
    "Chọn phong cách thiệp",
    "Tìm mẫu phù hợp với ngày vui của hai bạn. Đổi phong cách mà vẫn giữ nguyên nội dung.",
  ],
  [
    "02",
    "Kể chuyện tình yêu",
    "Nhập thông tin, lời mời, ảnh đại diện và lịch trình. Xem trước từng thay đổi.",
  ],
  [
    "03",
    "Gửi lời mời",
    "Xuất bản, chia sẻ đường link hoặc mã QR qua Zalo, Messenger hay tin nhắn.",
  ],
];
const features = [
  ["◷", "Ngày giờ & lịch trình", "Ghi rõ ngày, giờ đón khách và địa điểm."],
  ["⌖", "Chỉ đường thuận tiện", "Khách mở bản đồ đến địa chỉ bạn chọn."],
  ["▦", "Chia sẻ bằng QR", "Mỗi thiệp xuất bản đều có đường link và mã QR."],
  ["♡", "Câu chuyện hai bạn", "Thêm lời mời, ảnh cưới từ URL và dress code."],
  ["✓", "Xác nhận tham dự", "Khách gửi RSVP, bạn theo dõi trong dashboard."],
  ["✧", "Tùy chỉnh nhanh", "Chọn mẫu và xem thay đổi ngay trong trình sửa."],
];
export default function Home() {
  return (
    <>
      <Brand />
      <main>
        <Hero />
        <section className="romantic-statement wrap">
          <h2>
            Mỗi chuyện tình yêu đều xứng đáng có <em>một lời mời riêng.</em>
          </h2>
          <p>
            Mùa Thương gói tất cả những điều quan trọng của ngày cưới vào một
            tấm thiệp trực tuyến. Khách mở trên điện thoại, không cần tải ứng
            dụng.
          </p>
        </section>
        <section className="wrap how-section" id="howItWorks">
          <div className="how-art">
            <div className="gate-frame" />
            <span>together, forever</span>
          </div>
          <div>
            <p className="kicker">— ĐƠN GIẢN VÀ TINH TẾ —</p>
            <h2>Ba bước để trao lời mời</h2>
            <ol className="how-list">
              {steps.map(([n, title, description]) => (
                <li key={n}>
                  <b>{n}</b>
                  <div>
                    <h3>{title}</h3>
                    <p>{description}</p>
                  </div>
                </li>
              ))}
            </ol>
            <Link className="text-link" href="/editor">
              Bắt đầu ngay →
            </Link>
          </div>
        </section>
        <section className="wrap section catalog-feature" id="templates">
          <div className="section-heading">
            <div>
              <p className="kicker">— BỘ SƯU TẬP —</p>
              <h2>Khoảnh khắc mang dấu ấn riêng</h2>
            </div>
            <Link className="outline" href="/templates">
              Xem tất cả {templates.length} mẫu →
            </Link>
          </div>
          <TemplateCards items={templates.slice(0, 4)} />
        </section>
        <section className="feature-section" id="features">
          <div className="wrap">
            <p className="kicker centered">— MỌI THỨ TRONG MỘT ĐƯỜNG LINK —</p>
            <h2 className="centered">Những điều trên tấm thiệp của bạn</h2>
            <p className="centered muted">
              Gửi đúng thông tin, nhận đúng lời chúc.
            </p>
            <div className="feature-grid grid gap-5">
              {features.map(([icon, title, description]) => (
                <article key={title}>
                  <span aria-hidden="true">{icon}</span>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
        <section className="final-cta">
          <div className="wrap">
            <p className="kicker">MỘT CHƯƠNG MỚI</p>
            <h2>
              Ngày vui của hai bạn bắt đầu
              <br /> từ <em>một lời mời.</em>
            </h2>
            <p>
              Chọn mẫu và chỉnh sửa theo ý mình, sau đó gửi tới những người
              thương.
            </p>
            <Link href="/editor" className="btn">
              Tạo thiệp của bạn →
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
