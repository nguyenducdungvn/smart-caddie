# Smart Personal Caddie

Caddie thông minh của riêng bạn: ghi điểm, đọc ảnh bảng điểm, tư vấn từng lỗ và chọn gậy, phân tích phong độ, sân golf Việt Nam, bạn chơi, túi gậy, caddie. Ứng dụng web cài được lên điện thoại (PWA), chạy khi mất mạng, dữ liệu lưu ngay trên máy người dùng.

- Địa chỉ: https://caddie.gieomamsuckhoe.com
- Cài lên điện thoại: iPhone mở bằng Safari → Chia sẻ → *Thêm vào MH chính*; Android mở bằng Chrome → ⋮ → *Cài đặt ứng dụng*.
- Kết nối AI (đọc ảnh, tư vấn sâu): liên hệ Dũng – 0983 041 223.

## Cấu trúc
- `src/` – mã chung, đồng bộ từ repo `ptc-golf-caddie` (bản cho PHATECO). **Không sửa trực tiếp** ở đây; sửa ở PHATECO rồi đồng bộ.
- `brand/` – lớp thương hiệu riêng: `smart.js` (logo, xưng hô, phần kết nối AI, dữ liệu mẫu), `logo.py` → `logo.svg/png`, `logo_tpl.txt`.
- `build.py` – ghép `src/` + `brand/`, đổi tên/xưng hô (sếp → bạn), bỏ bảng điểm thật của PHATECO, đóng gói PWA ra gốc repo, `CNAME`.
- `backend/` – Cloudflare Worker giữ khóa Claude API (xem `backend/README.md`).
- `tools/sync_from_ptc.sh` – lấy mã mới từ PHATECO và dựng lại.

## Dựng
```
python3 build.py 1.0.0
```
