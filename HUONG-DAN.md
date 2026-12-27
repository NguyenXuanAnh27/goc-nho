# Góc Nhỏ Hai Ta: hướng dẫn cài

## 0. Chạy thử trên máy tính (Antigravity)
Giải nén, mở thư mục `goc-nho`, chạy `npm run serve`, mở địa chỉ hiện ra.
Khi `js/config.js` còn trống, app chạy **chế độ một máy** (không đồng bộ).

## 1. Tạo Supabase (để hai máy thấy nhau)
1. Vào supabase.com, tạo project mới (gói Free).
2. **SQL Editor**: dán toàn bộ `supabase/schema.sql`, bấm Run.
3. **Authentication > Sign In / Providers**: TẮT "Allow new users to sign up".
4. **Authentication > Users > Add user > Create new user**: tạo 2 tài khoản (email và mật khẩu mạnh), tick auto confirm.
5. Quay lại **SQL Editor**, sửa email rồi chạy:
   ```sql
   insert into public.members (user_id, slot) select id, 'p1' from auth.users where email = 'email-cua-anh@example.com';
   insert into public.members (user_id, slot) select id, 'p2' from auth.users where email = 'email-cua-chi@example.com';
   ```
   `p1` là anh, `p2` là chị.
6. Lấy **Project URL** và **Publishable key** (nút Connect, hoặc Settings > API Keys) dán vào `js/config.js`.

Chỉ dùng key `sb_publishable_...`. **Không bao giờ** dán `sb_secret_...` hay `service_role` vào code.

## 2. Đưa lên GitHub Pages
1. Tạo repo mới trên GitHub, ví dụ `goc-nho`. Gói Free cần repo **public**.
2. Trong thư mục `goc-nho` (đã điền `js/config.js`), chạy:
   ```bash
   git init && git add . && git commit -m "Góc Nhỏ Hai Ta"
   git branch -M main
   git remote add origin https://github.com/<ten-github>/goc-nho.git
   git push -u origin main
   ```
3. Repo > **Settings > Pages** > Source: **Deploy from a branch** > `main`, thư mục `/ (root)` > Save.
4. Đợi vài phút, mở `https://<ten-github>.github.io/goc-nho/`.
5. Sửa code xong: `git add . && git commit -m "..." && git push`. Giữ nguyên tên repo, đổi tên là đổi địa chỉ, phải cài lại.

**Repo public nên ai cũng đọc được code.** Publishable key nằm trong đó là bình thường (đã có đăng nhập + RLS).
Tuyệt đối không commit: secret key, mật khẩu, file sao lưu, email thật trong `schema.sql`.

## 3. Cài lên iPhone (làm trên cả hai máy)
1. Mở link bằng **Safari**.
2. Nút Chia sẻ > **Thêm vào MH chính**.
3. Mở app **từ icon** rồi mới đăng nhập. App ở màn hình chính lưu dữ liệu riêng với Safari.

Máy anh đăng nhập trước và điền tên, ngày yêu, sinh nhật. Sau đó mới đến máy chị.

## 4. Checklist thử trên 2 máy thật
- [ ] Anh gửi lời nhắn, máy chị thấy thư chưa mở.
- [ ] Gửi thư hẹn ngày mai: hôm nay máy chị không thấy.
- [ ] Anh thêm quà bí mật: máy chị không thấy.
- [ ] Bật chế độ máy bay, thêm mục tiêu, tắt đi: máy kia nhận được.
- [ ] Tick một mục tiêu, thêm ảnh: máy kia xem được.
- [ ] Chấm tròn cạnh số ngày màu xanh = đã đồng bộ, đỏ = lỗi hoặc mất mạng (xem chữ ở cuối trang).

## Cần biết
- **Gói Free của Supabase bị tạm dừng nếu 7 ngày gần như không dùng.** Vào Dashboard bấm Resume là chạy lại.
- Hai người sửa **cùng một mục** lúc mất mạng: bản đẩy lên sau cùng thắng.
- "Tải bản sao lưu" **không gồm ảnh**, và file đọc được bằng mắt thường, giữ cẩn thận.
- Đăng xuất sẽ xóa dữ liệu trên máy đó (bản trên máy chủ còn).
- Không có thông báo đẩy (push notification).
- Bản này dùng kho dữ liệu mới, không lấy dữ liệu thử của bản cũ.

## Cho lập trình viên
| File | Nội dung |
|---|---|
| `js/app.js` | Giao diện 5 tab, kiểm tra dữ liệu |
| `js/features.js` | Ảnh, ngày đặc biệt, sao lưu, đăng nhập, khởi động |
| `js/records.js` | Đổi state ↔ bản ghi, tính khác biệt (hàm thuần) |
| `js/sync.js` | Đẩy/kéo với Supabase |
| `js/photos.js` | Nén và lưu ảnh (IndexedDB) |
| `supabase/schema.sql` | Bảng và luật bảo mật (RLS) |
| `sw.js` | Chạy offline; thêm/bớt file thì cập nhật `ASSETS` và `VERSION` |

Thêm class Tailwind mới thì chạy `npm install` một lần, rồi `npm run build:css`.
