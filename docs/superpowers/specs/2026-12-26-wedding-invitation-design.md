# WeddingInvitation — Thiết kế hệ thống (đề xuất MVP)

## 1. Mục tiêu
Nền tảng tự phục vụ cho nhiều cặp đôi: chọn mẫu, nhập nội dung đám cưới, xem trước, xuất bản và chia sẻ một đường dẫn thiệp riêng. Tham khảo luồng sản phẩm của [Vows](https://ketduyen.me/), không sao chép mã nguồn, hình ảnh hoặc thiết kế của dịch vụ khác.

## 2. Phạm vi MVP
- Khách vãng lai: xem landing page, kho mẫu và demo.
- Chủ thiệp: đăng ký, đăng nhập; tạo nhiều thiệp; chọn mẫu; sửa nội dung, ảnh, sự kiện, thời gian, địa điểm; xem trước, xuất bản và ngừng xuất bản.
- Khách mời: xem thiệp công khai trên điện thoại hoặc desktop; mở bản đồ, gửi RSVP và lời chúc; chia sẻ link/QR.
- Quản trị viên: quản lý mẫu, danh mục, trạng thái hiển thị; hỗ trợ xử lý nội dung vi phạm.
- Bắt đầu với 3 mẫu thiết kế gốc (hiện đại, truyền thống, tối giản). Chưa có canvas kéo thả, thanh toán, tên miền tùy chỉnh hoặc tích hợp nền tảng nhắn tin. Âm thanh tùy chọn chỉ từ nguồn được người dùng cung cấp hoặc được cấp phép.

## 3. Phương án kiến trúc
A. Monorepo, hai ứng dụng tách biệt (khuyến nghị): Next.js làm web; API nhẹ chạy Node.js (Express) làm REST API; Supabase cung cấp PostgreSQL, Auth, Storage. Chung kiểu dữ liệu có kiểm soát, thuận lợi phát triển và triển khai độc lập.
B. Tách repo frontend/backend: dễ phân quyền nhóm lớn, nhưng tăng việc quản lý phiên bản và đồng bộ API.
C. Next.js full-stack với Route Handlers: ít thành phần nhưng không phù hợp yêu cầu tách backend Node.js thành ứng dụng riêng.
Chọn A cho giai đoạn MVP; backend modular monolith, không cần microservices.

```text
Client (Next.js App Router, TypeScript, Tailwind CSS)
   | REST + session access token
   v
Express API (Node.js, TypeScript)
   | authorized queries
   v
Supabase PostgreSQL + Auth + Storage
```

## 4. Cấu trúc mã nguồn
```text
weddingInvitation/
  apps/
    web/       # landing, template catalog, dashboard, editor, public invitation
    api/       # auth integration, templates, invitations, media, RSVP, admin
  packages/
    contracts/ # shared types and validation, no secrets
  supabase/
    migrations/
  docs/
```
Đề xuất pnpm workspace, TanStack Query cho dữ liệu client, shadcn/ui cho dashboard, kiểm tra dữ liệu request ở API, Swagger/OpenAPI. Không ghi thông tin kết nối thật vào repo.

## 5. Dữ liệu và bảo mật
- profiles (user_id từ Supabase Auth, tên hiển thị)
- templates (slug, title, category, config, enabled)
- invitations (owner_id, template_id, slug duy nhất, status draft/published, published_at)
- invitation_content (invitation_id, thông tin cặp đôi và cấu hình theo schema có version)
- wedding_events (invitation_id, tên sự kiện, thời gian, địa điểm, bản đồ)
- media (invitation_id, storage_path, sort_order)
- rsvps (invitation_id, tên, trạng thái tham dự, số khách, lời nhắn)
- wishes (invitation_id, nội dung, trạng thái duyệt)
Tách template và dữ liệu nội dung để thay đổi template không làm mất thông tin. Bản nháp riêng tư. Khi xuất bản, API chỉ trả trường được phép công khai; RSVP và thông tin quản lý chỉ chủ thiệp xem. RLS kiểm tra quyền sở hữu, tuyệt đối không đưa khóa secret/service role vào frontend; upload ảnh được kiểm tra loại, dung lượng và đường dẫn. API xác thực access token và kiểm soát phân quyền, hạn chế spam RSVP/lời chúc.

## 6. Luồng chính
1. Chọn template từ catalog → đăng nhập → tạo thiệp draft.
2. Nhập cô dâu/chú rể, sự kiện, thông điệp, ảnh → preview → lưu.
3. Xuất bản → tạo URL /i/[slug] và QR → chia sẻ.
4. Khách mời truy cập URL → RSVP/lời chúc → chủ thiệp theo dõi dashboard.
5. Chủ thiệp đổi template hoặc cập nhật dữ liệu, ngừng xuất bản theo nhu cầu.

## 7. Tiêu chí nghiệm thu
- Một tài khoản tạo, sửa, xem trước, xuất bản thiệp và thay đổi template mà không mất dữ liệu.
- Người dùng khác không đọc/sửa được bản nháp; link thiệp chưa xuất bản không truy cập công khai.
- Khách mời mở link trên mobile và desktop; có lịch, bản đồ, ảnh, QR và RSVP.
- RSVP/lời chúc xuất hiện trong dashboard đúng thiệp; API từ chối dữ liệu sai và có chống spam cơ bản.
- Không có khóa bí mật trong git; có README, .env.example, migration và hướng dẫn chạy local.
- Có kiểm thử luồng đăng nhập, quyền sở hữu, xuất bản và RSVP.

## 8. Thứ tự triển khai
1. Khởi tạo workspace, Next.js, Express, Supabase local/dev và quản lý biến môi trường.
2. Auth + hồ sơ + quyền sở hữu.
3. Kho template và quản lý thiệp.
4. Trình chỉnh nội dung + preview + upload ảnh.
5. Trang thiệp công khai + QR + RSVP/lời chúc.
6. Dashboard quản lý, admin, kiểm thử, tối ưu mobile.
Chạy local trước; chỉ triển khai dịch vụ trả phí hoặc tạo dự án cloud thật sau khi thống nhất môi trường.

Trạng thái: thiết kế dự kiến, chờ xác nhận trước khi triển khai mã nguồn.
