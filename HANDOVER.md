# Smart Personal Caddie – bàn giao (bản 1, 03/12/2026)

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
- Lời mời ủng hộ (mời Dũng cà phê, VietQR BIDV) vẫn bật như bản PHATECO – cần anh Dũng quyết định có giữ cho khách ngoài không, hay chuyển sang thu phí.
- Học & hướng dẫn, dữ liệu sân dùng chung với PHATECO.
