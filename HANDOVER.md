# Smart Personal Caddie – bàn giao (bản 4, 04/12/2026)

Nhánh thương mại của PHATECO Golf Caddie cho khách cá nhân (không phải sếp PHATECO). Tài liệu đầy đủ về kiến trúc, dữ liệu sân, kinh nghiệm: HANDOVER.md của repo `ptc-golf-caddie`.

## Khác với bản PHATECO
- Tên: **Smart Personal Caddie** (ngắn: Smart Caddie). Logo mới `brand/logo.svg` – ghim định vị + bóng golf có đường dữ liệu + tia sáng AI.
- Xưng hô “bạn” (thay “sếp”); app vẫn xưng “em”.
- Không có bảng điểm thật/tên người của PHATECO; dữ liệu mẫu là 6 trận minh hoạ ngẫu nhiên (Tôi, Anh Minh, Anh Hùng). Không có thẻ “nhận tên”, không có bảng năm sinh theo tên.
- Chưa nhập năm sinh → màu xanh lá thương hiệu; nhập năm sinh → màu theo mệnh như bản gốc.
- Kết nối AI: chỉ ghi “liên hệ Dũng – 0983 041 223 để được hướng dẫn”, không hướng dẫn lấy API.
- Khóa lưu trữ cục bộ `smart-caddie-v1`; tệp sao lưu `smart-caddie-saoluu-*.json`.
- Worker riêng `smart-caddie-ai` (backend/), mặc định cho phép nguồn caddie.gieomamsuckhoe.com.

## Xuất bản
- GitHub Pages từ gốc nhánh `main`, `CNAME` = caddie.gieomamsuckhoe.com.
- DNS (Cloudflare, tài khoản nddzungx@gmail.com): `CNAME caddie → nguyenducdungvn.github.io`, **DNS only** (mây xám) để GitHub cấp chứng chỉ HTTPS.

## Còn tồn tại
- Lời mời ủng hộ: giữ như PHATECO (đã chốt 03/12); tiếng Anh dùng PayPal (ndd.phateco@gmail.com) – chưa thử thanh toán thật.
- Học & hướng dẫn, dữ liệu sân dùng chung với PHATECO.

## Bản 1.2.0 (03/12/2026)
- Đồng bộ mã PHATECO 6.3.0 (`src/v8.js`): ảnh & AI chạy khi mạng yếu (nén thích ứng, tiến trình, gửi lại, chờ có mạng), cắt ảnh khuôn mặt / bảng điểm, hướng dẫn trong app, sửa ô điểm không nhảy trang. Chi tiết: HANDOVER.md của ptc-golf-caddie mục 3g.
- `build.py`: thêm `/*V8*/`, thay `__VER__` bằng số phiên bản.
- Worker mới (`backend/worker.js`) – cần dán lại vào `smart-caddie-ai` (backend/README.md cuối tệp).
- `HUONG-DAN-SU-DUNG.pdf` (10 trang) → https://caddie.gieomamsuckhoe.com/HUONG-DAN-SU-DUNG.pdf
- Cập nhật mã chung sau này: `sh tools/sync_from_ptc.sh ../ptc-golf-caddie <phiên bản>` rồi chép lại PDF nếu hướng dẫn đổi.

## Bản 1.3.0 (04/12/2026)
- Đồng bộ PHATECO 6.4.0 (`src/v9.js`): tip chỉ hiện khi Caddie *Rất hài lòng* + trận ≥ *Hài lòng*; hạn dùng mã + nút **Xin gia hạn** (email ndd.phateco@gmail.com / SMS / Zalo + `/renew`); HDC theo đúng tee.
- `brand/v9s.js`: **EN/VI** (nút đầu trang + thẻ Ngôn ngữ ở Mục khác, nhớ lựa chọn, mặc định theo ngôn ngữ máy); **tip PayPal** khi tiếng Anh ($3/$5/$10/tự nhập, vẫn có VietQR); **khóa Claude API riêng của khách** (chỉ lưu trên máy, không vào sao lưu, gọi thẳng api.anthropic.com, chọn model).
- `brand/i18n.js` + `brand/en.tsv`: lớp dịch theo từ điển cụm, chèn sau bước đổi xưng hô trong `build.py`. Thêm chữ mới → thêm dòng vào en.tsv → build lại.
- Worker mới: `ACCESS_CODES` = `khach1:MA:2027-01-31` (ngày hết hạn tuỳ chọn). Gia hạn = sửa ngày, giữ mã. Chi tiết: backend/README.md cuối tệp.
- Kiểm thử: `python3 ../ptc-golf-caddie/tools/guide/test_v9.py . smart` (40/40 đạt).
- Chi tiết đầy đủ + so sánh với vHandicap: HANDOVER.md của ptc-golf-caddie mục 3h.

## Bản 1.4.0 (04/12/2026)
- Đồng bộ PHATECO 6.5.0 (`src/v10.js`): **Tìm sân mới** bằng AI + tìm kiếm web hoặc đọc từ ảnh bảng điểm → người dùng xác nhận → tự thêm (email gửi ndd.phateco@gmail.com để đưa vào danh sách chung); thêm sân Sono Felice.
- Khóa riêng của khách cũng tìm web được; câu trả lời tiếng Anh áp dụng cả khi dùng khóa riêng.
- Cần bật Web search trên Claude Console cho tài khoản chạy Worker. Chi tiết: HANDOVER.md của ptc-golf-caddie mục 3i.
