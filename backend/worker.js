/**
 * Smart Personal Caddie – máy chủ AI (Cloudflare Worker)
 * Giữ khóa Claude API ở phía máy chủ. Điện thoại chỉ gửi "mã truy cập cá nhân" + mã máy ẩn danh.
 *
 * Biến môi trường (Settings → Variables and Secrets):
 *   ANTHROPIC_API_KEY  (Secret)  – khóa Claude API
 *   ACCESS_CODES       (Secret)  – danh sách mã truy cập, dạng  "khach1:MA_BI_MAT_1:2027-01-31,khach2:MA_BI_MAT_2"
 *                      Phần thứ 3 (tuỳ chọn) là NGÀY HẾT HẠN (YYYY-MM-DD, hết ngày đó theo giờ VN). Không ghi = không hết hạn.
 *                      GIA HẠN: chỉ sửa ngày rồi Deploy – giữ nguyên mã, người dùng không phải nhập lại, dữ liệu trên máy không ảnh hưởng.
 *   MODEL              (Text, tuỳ chọn) – mặc định claude-sonnet-5-5
 *   MODEL_VISION       (Text, tuỳ chọn) – model dùng cho việc đọc ảnh (tier "complex"); mặc định = MODEL
 *   ALLOWED_ORIGINS    (Text, tuỳ chọn) – mặc định https://caddie.gieomamsuckhoe.com,https://nguyenducdungvn.github.io
 *   MAX_DEVICES        (Text, tuỳ chọn) – số máy tối đa cho mỗi mã, mặc định 2 (chỉ có tác dụng khi gắn KV)
 *   DAILY_LIMIT        (Text, tuỳ chọn) – số lượt hỏi AI tối đa mỗi mã mỗi ngày, mặc định 80 (khi gắn KV)
 *   ADMIN_CODE         (Secret, tuỳ chọn) – mở  /stats?admin=...  để xem mỗi mã dùng trên mấy máy, bao nhiêu lượt;
 *                      /reset?admin=...&who=khach1  để xoá danh sách máy của một người (khi họ đổi điện thoại)
 * Gắn KV (tuỳ chọn, nên có): Settings → Bindings → Add → KV namespace, tên biến  CADDIE_KV
 */
export default {
  async fetch(req, env) {
    const origins = (env.ALLOWED_ORIGINS || "https://caddie.gieomamsuckhoe.com,https://nguyenducdungvn.github.io").split(",").map(s => s.trim());
    const origin = req.headers.get("Origin") || "";
    const cors = {
      "Access-Control-Allow-Origin": origins.includes(origin) ? origin : origins[0],
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Vary": "Origin",
    };
    if (req.method === "OPTIONS") return new Response(null, { headers: cors });
    const url = new URL(req.url);
    const kv = env.CADDIE_KV;
    const today = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10); // giờ Việt Nam

    // Trang thống kê cho người quản trị
    // ACCESS_CODES: ten:MA[:YYYY-MM-DD]
    const list = (env.ACCESS_CODES || "").split(",").map(x => x.split(":").map(s => s.trim())).filter(x => x[0] && x[1]);
    const byCode = Object.fromEntries(list.map(x => [x[1], { who: x[0], until: x[2] || "" }]));

    if (req.method === "GET" && url.pathname === "/stats") {
      if (!env.ADMIN_CODE || url.searchParams.get("admin") !== env.ADMIN_CODE) return json({ error: "not_found" }, 404, cors);
      if (!kv) return json({ error: "no_kv", hint: "Gắn KV namespace tên CADDIE_KV để có thống kê" }, 200, cors);
      const names = list.map(x => x[0]);
      const out = {};
      for (const n of names) {
        const devs = JSON.parse((await kv.get("dev:" + n)) || "{}");
        const days = {};
        for (let i = 0; i < 7; i++) {
          const d = new Date(Date.now() + 7 * 3600e3 - i * 86400e3).toISOString().slice(0, 10);
          days[d] = +((await kv.get("q:" + n + ":" + d)) || 0);
        }
        const it = list.find(x => x[0] === n) || [];
        out[n] = { han_dung: it[2] || "không hạn", het_han: !!(it[2] && it[2] < today), so_may: Object.keys(devs).length, may: devs, luot_7_ngay: days,
                   xin_gia_han: JSON.parse((await kv.get("renew:" + n)) || "[]") };
      }
      return json(out, 200, cors);
    }

    if (req.method === "GET" && url.pathname === "/reset") {
      if (!env.ADMIN_CODE || url.searchParams.get("admin") !== env.ADMIN_CODE || !kv) return json({ error: "not_found" }, 404, cors);
      const who = url.searchParams.get("who") || "";
      await kv.delete("dev:" + who);
      return json({ ok: true, da_xoa_may_cua: who }, 200, cors);
    }

    if (req.method !== "POST" || (url.pathname !== "/ask" && url.pathname !== "/renew")) return json({ error: "not_found" }, 404, cors);

    let body;
    try { body = await req.json(); } catch { return json({ error: "bad_json" }, 400, cors); }
    const acc = byCode[body.code];
    if (!acc) return json({ error: "bad_code" }, 401, cors);
    const who = acc.who, until = acc.until;
    const dev = String(body.dev || "khong-ro").slice(0, 40);

    // Người dùng bấm "Xin gia hạn" trong app: ghi lại để người quản trị thấy ở /stats (và trong Logs)
    if (url.pathname === "/renew") {
      console.log(JSON.stringify({ who, dev, renew: true, until }));
      if (kv) {
        const k = "renew:" + who, arr = JSON.parse((await kv.get(k)) || "[]");
        arr.push({ ngay: today, may: dev, ten: String(body.name || "").slice(0, 60) });
        await kv.put(k, JSON.stringify(arr.slice(-10)), { expirationTtl: 120 * 86400 });
      }
      return json({ ok: true, who, until }, 200, cors);
    }
    // Hết hạn (so theo ngày giờ VN): trả về tên mã + ngày hạn để app hiện nút "Xin gia hạn"
    if (until && until < today) return json({ error: "expired", who, until }, 403, cors);

    if (kv) {
      // Giới hạn số máy cho mỗi mã
      const devs = JSON.parse((await kv.get("dev:" + who)) || "{}");
      if (!devs[dev]) {
        if (Object.keys(devs).length >= +(env.MAX_DEVICES || 2)) {
          console.log(JSON.stringify({ who, dev, blocked: "too_many_devices" }));
          return json({ error: "too_many_devices" }, 403, cors);
        }
        devs[dev] = { first: today };
      }
      devs[dev].last = today;
      await kv.put("dev:" + who, JSON.stringify(devs));
      // Giới hạn lượt mỗi ngày
      const qk = "q:" + who + ":" + today, n = +((await kv.get(qk)) || 0);
      if (n >= +(env.DAILY_LIMIT || 80)) return json({ error: "daily_limit" }, 429, cors);
      await kv.put(qk, String(n + 1), { expirationTtl: 40 * 86400 });
    }

    const prompt = String(body.prompt || "").slice(0, 12000);
    const images = (Array.isArray(body.images) ? body.images : []).slice(0, 3).filter(x => typeof x === "string" && x.length > 100);
    // Anthropic giới hạn ~5 MB mỗi ảnh; app đã nén còn 150–450 KB, chặn sớm ảnh bất thường
    if (images.some(b64 => b64.length > 6.5e6)) return json({ error: "image_too_large" }, 413, cors);
    const content = images.map(b64 => ({ type: "image", source: { type: "base64", media_type: b64.startsWith("iVBOR") ? "image/png" : "image/jpeg", data: b64 } }));
    content.push({ type: "text", text: prompt + (body.json ? "\n\nChỉ trả về JSON hợp lệ, không thêm chữ nào khác, không dùng ```." : "") });
    const model = (body.tier === "complex" && env.MODEL_VISION) || env.MODEL || "claude-sonnet-5-5";

    // body.web: cho Claude tìm kiếm web (tìm thông tin sân mới). Cần bật Web search trong Claude Console (Settings → Privacy).
    const areq = {
      model, max_tokens: images.length || body.web ? 4000 : 2000,
      system: body.lang === "en"
        ? "You are a golf caddie assistant. Reply in English. When reading a scorecard photo: read every cell carefully, never invent numbers; mark unsure cells as unsure."
        : "Bạn là trợ lý caddie golf, trả lời tiếng Việt. Khi đọc ảnh bảng điểm: đọc cẩn thận từng ô, không bịa số; ô không chắc thì đánh dấu là chưa chắc.",
      messages: [{ role: "user", content }],
    };
    if (body.web) areq.tools = [{ type: "web_search_20250305", name: "web_search", max_uses: 5 }];
    let d, r, parts = [];
    for (let turn = 0; turn < 3; turn++) {
      try {
        r = await fetch("https://api.anthropic.com/v1/messages", {
          method: "POST",
          headers: { "x-api-key": env.ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01", "content-type": "application/json" },
          body: JSON.stringify(areq),
        });
      } catch (e) {
        return json({ error: "upstream_network" }, 502, cors);
      }
      if (!r.ok) {
        let detail = "";
        try { const e = await r.json(); detail = String((e.error && e.error.message) || "").slice(0, 200); } catch {}
        console.log(JSON.stringify({ who, dev, upstream: r.status, detail }));
        return json({ error: "upstream_" + r.status, detail }, 502, cors);
      }
      d = await r.json();
      parts = parts.concat(d.content || []);
      if (d.stop_reason !== "pause_turn") break;
      areq.messages = areq.messages.concat([{ role: "assistant", content: d.content }]); // tìm kiếm dài: cho Claude làm tiếp
    }
    const text = parts.filter(c => c.type === "text").map(c => c.text).join(body.web ? "" : "\n");
    console.log(JSON.stringify({ who, dev, model, web: !!body.web, searches: d.usage?.server_tool_use?.web_search_requests, imgKB: images.map(x => Math.round(x.length * 0.75 / 1024)), in: d.usage?.input_tokens, out: d.usage?.output_tokens, stop: d.stop_reason })); // theo dõi chi phí theo người + máy, không ghi nội dung
    return json({ text, stop: d.stop_reason, who, until }, 200, cors);
  },
};
function json(o, status, headers) { return new Response(JSON.stringify(o), { status, headers: { ...headers, "Content-Type": "application/json; charset=utf-8" } }); }
