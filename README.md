# WeddingInvitation · Mùa Thương
Nền tảng thiệp cưới trực tuyến cho nhiều cặp đôi, lấy cảm hứng từ trải nghiệm công khai của KetDuyen, dùng nhận diện, mã nguồn, nội dung và hình ảnh AI tự tạo riêng.

## Chức năng
- Trang chủ phong cách điện ảnh, cổng hoa hồng, hiệu ứng mở cổng có bỏ qua và giảm chuyển động.
- Kho 9 mẫu thiệp, tìm kiếm có bỏ dấu tiếng Việt, lọc 6 phong cách, trang mẫu riêng.
- Tạo/chỉnh thiệp với nội dung, ảnh cưới bằng URL HTTPS, câu chuyện, ngày giờ, địa điểm, dress code và xem trước.
- Đăng ký/đăng nhập Supabase Auth, bản nháp, xuất bản/thu hồi, QR, Google Maps, đếm ngược và RSVP; dashboard chủ thiệp.
- Giai đoạn thử nghiệm: chưa thanh toán, chưa upload album trực tiếp, chưa có nhạc nền hoặc admin. Hình minh họa không phải ảnh cưới của người dùng.

## Cấu trúc repo
```
frontend/      # Next.js + React + TypeScript + Tailwind CSS
  app/         # App Router: routes, dashboard, editor, guest invitation
  components/  # reusable UI
  lib/         # Axios client, templates
  features/    # Auth + invitation API/query hooks
  types/       # invitation and RSVP contracts
  public/      # images
backend/       # Node.js + Express + TypeScript (Modular Monolith)
  src/
    modules/   # auth, invitations, rsvp (route/service/repository/types)
    infrastructure/ # Supabase and demo repositories
    shared/    # env, HTTP middleware, errors
  test/        # API and business-module tests
supabase/      # database migrations
docs/          # notes and tests
```
Hai thư mục có package.json riêng; npm workspace ở root dùng chung lockfile. Lệnh dev:web và dev:api vẫn được hỗ trợ.

## Chạy trên máy cá nhân
Node.js 22+ (đã kiểm tra Node 24). Chạy tại root: `npm ci`.
Để chạy dữ liệu thật, dùng project Supabase riêng `weddingInvitation`, nhận file cấu hình riêng từ người quản lý hoặc tự sao chép hai `.env.example` thành `backend/.env` và `frontend/.env.local`, lấy Project URL và **publishable key** tại Dashboard. Không cần service role/secret key. Chỉ để đúng project trong các env; không commit env thật.
```
npm run dev:backend
npm run dev:frontend
```
Chạy với hai terminal riêng, mở http://localhost:3000.
Nếu muốn demo nội bộ không dùng Supabase: trong API env đặt DEMO_MODE=true, bỏ NEXT_PUBLIC_SUPABASE_URL và KEY phía web; demo RAM, reset khi API khởi động lại, chỉ lắng nghe localhost.

## Supabase
Migrations nằm ở `supabase/migrations`; ba migrations đã được áp dụng vào project weddingInvitation ngày 27/12/2026, không chạy lại trên project đang hoạt động. Không dùng Pixelmart. RLS chủ thiệp kiểm soát đọc/tạo/sửa dữ liệu; API dùng JWT từng request và publishable key. Khách chỉ đọc được thiệp published theo slug ngẫu nhiên và gửi RSVP qua hai RPC với trường giới hạn. Các chức năng đặc quyền thuộc schema riêng không expose; có kiểm soát tốc độ ở cả API và DB. Test SQL đã chạy với tài khoản tổng hợp trong transaction rollback, project còn trống sau test.

Khi triển khai thật, dùng HTTPS, cấu hình WEB_ORIGIN / NEXT_PUBLIC_API_URL, Auth Site URL và redirect URLs, kiểm tra email đăng ký & xác nhận; dùng chống spam bổ sung trước public production. Ảnh ngoài bằng URL HTTPS do chủ thiệp cung cấp; ảnh phải được phép sử dụng và truy cập công khai khi xuất bản.

## Kiểm thử
```
npm test
npm run typecheck
npm run build
```
Mã nguồn: Next.js App Router / React / TypeScript (TSX) / Tailwind CSS 4 / Axios / TanStack Query, Node.js / Express / TypeScript Modular Monolith, Supabase PostgreSQL / Auth. Không chứa secret hay khóa service role.

## Data fetching frontend
- `frontend/lib/http-client.ts`: Axios instance factory, typed requests, errors, timeout 15s, AbortSignal, credentials explicitly scoped per private request.
- `frontend/app/providers.tsx`: QueryClientProvider; queries cache trong RAM, retry tối đa một lần cho network/5xx, mutations không tự retry.
- `frontend/features/auth/`: Supabase Auth và session context; chuyển user hoặc logout hủy và xóa cache private. Không để access token trong query key.
- `frontend/features/invitations/invitations.api.ts`: REST functions; `invitations.queries.ts`: useQuery/useMutation, invalidation sau sửa, xuất bản, RSVP.
- `frontend/test/`: kiểm thử Axios header, lỗi/cancel và cách ly cache; `npm test` chạy cả frontend và backend.

## Backend Modular Monolith
Xem chi tiết [backend/README.md](backend/README.md). Một API server, một database, ba module nghiệp vụ độc lập theo interface. Dev chạy TypeScript qua tsx loader; build production thành JavaScript. Migrations Supabase hiện có không thay đổi.
