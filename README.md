# WeddingInvitation · Mùa Thương
Website tạo thiệp cưới online cho nhiều người dùng: kho 3 mẫu gốc, thiết lập thông tin, preview, lưu bản nháp, xuất bản link, QR, RSVP và dashboard. MVP, chưa có thanh toán, media upload, admin mẫu và nhạc nền.

## Chạy local
Node.js 22+ (đã dùng Node 24). Tại thư mục root:
```bash
npm ci
```
Copy `apps/api/.env.example` thành `apps/api/.env`; mặc định bật demo explicit. Copy `apps/web/.env.example` thành `apps/web/.env.local`. Chạy hai terminal:
```bash
npm run dev:api
npm run dev:web
```
Mở http://localhost:3000. Demo data trong RAM, reset khi API restart; demo token tách riêng mỗi phiên. Link chỉ truy cập trên môi trường local hiện tại. Không triển khai demo công khai.

## Kết nối Supabase riêng
1. Tạo một project riêng, không dùng chung project hiện hữu. Chạy migration trong thư mục supabase/migrations vào project mới (kiểm tra không trùng bảng).
2. Trong API .env, đặt DEMO_MODE=false, SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, SUPABASE_SECRET_KEY từ dashboard; secret chỉ ở backend.
3. Trong web .env.local, điền NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY và NEXT_PUBLIC_API_URL. Cấu hình Auth redirect/domain cho môi trường deploy. Production cần HTTPS, chính xác WEB_ORIGIN và giới hạn tốc độ bền vững cho các endpoint công khai.
4. Test đăng ký/đăng nhập và RLS; chưa áp dụng migration lên project thật trong bản này. Không bật demo trong production.

## Kiểm thử
```bash
npm test
npm run build
```
Backend: Express/Node, Supabase Auth/PostgreSQL; web: Next.js App Router/React. Migration dùng RLS, thu hồi quyền truy cập trực tiếp từ anon và authenticated; backend kiểm tra ownership trước khi đọc/ghi. Không cam kết production security trước kiểm thử trên Supabase thật.
