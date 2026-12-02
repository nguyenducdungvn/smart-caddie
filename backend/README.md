# Máy chủ AI cho Smart Personal Caddie (Cloudflare Worker)

Tài liệu dành cho người quản trị (Dũng). Trong ứng dụng, khách chỉ thấy dòng “liên hệ Dũng – 0983 041 223 để được hướng dẫn”.

Khóa Claude API **chỉ** nằm ở Worker này, không bao giờ nằm trên điện thoại hay trong repo. Mỗi khách nhận một **mã truy cập cá nhân**.

## Cài một lần
1. Claude Console (https://platform.claude.com) → tạo API key riêng cho Smart Caddie, đặt **giới hạn chi tiêu/tháng**.
2. Cloudflare (tài khoản nddzungx@gmail.com) → **Workers & Pages → Create → Worker** → tên `smart-caddie-ai` → **Edit code** → dán `worker.js` → **Deploy**.
3. Worker → **Settings → Variables and Secrets**:
   - `ANTHROPIC_API_KEY` (Secret) – khóa ở bước 1 (tự dán, không gửi qua chat)
   - `ACCESS_CODES` (Secret) – `ten-khach-1:ma-dai-ngau-nhien-1,ten-khach-2:ma-dai-ngau-nhien-2` (mỗi mã ≥ 16 ký tự)
   - (tuỳ chọn) `MODEL`, `ALLOWED_ORIGINS` (mặc định `https://caddie.gieomamsuckhoe.com,https://nguyenducdungvn.github.io`)
4. Đưa cho khách: địa chỉ Worker (`https://smart-caddie-ai.<tài-khoản>.workers.dev`) + mã của họ → khách nhập ở **Mục khác → Cài đặt người dùng → Kết nối Smart Caddie AI**.

## Thu hồi mã / theo dõi chi phí
- Xoá mã khỏi `ACCESS_CODES` rồi Deploy lại – hết hiệu lực ngay.
- Worker → Logs ghi tên khách + số token (không ghi nội dung). Chi phí thật xem ở Claude Console.
- Nên tách Worker và API key của Smart Caddie khỏi bản PHATECO để tính chi phí riêng.

## Biết mã của ai bị lộ, giới hạn số máy (nên làm)
1. Cloudflare → **Storage & databases → Workers KV → Create** → tên `caddie-kv`.
2. Worker → **Settings → Bindings → Add → KV namespace** → Variable name `CADDIE_KV`, chọn `caddie-kv` → Deploy.
3. (Tuỳ chọn) thêm Text `MAX_DEVICES` (mặc định 2 máy/mã), `DAILY_LIMIT` (mặc định 80 lượt/mã/ngày), Secret `ADMIN_CODE` (mã quản trị riêng).
4. Xem thống kê: mở `https://<worker>.nddzungx.workers.dev/stats?admin=<ADMIN_CODE>` → mỗi người dùng trên mấy máy, mỗi ngày bao nhiêu lượt. Dấu hiệu lộ mã: số máy vượt số máy thật của người đó, số lượt tăng bất thường, lượt dùng vào giờ người đó không chơi.
5. Người đổi điện thoại (máy mới bị chặn “quá nhiều máy”): mở `/reset?admin=<ADMIN_CODE>&who=<tên>` để xoá danh sách máy cũ.
6. Lộ mã: đổi mã của người đó trong `ACCESS_CODES` → Deploy. Lộ khóa Claude API: xoá khóa trên Claude Console, tạo khóa mới, dán lại vào Worker.
- Không gắn KV thì Worker vẫn chạy, chỉ ghi Logs (tên + mã máy + số token) – xem ở Worker → Observability/Logs.
