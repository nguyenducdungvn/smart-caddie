/**
 * Smart Personal Caddie – máy chủ AI (Cloudflare Worker)
 * Giữ khóa Claude API ở phía máy chủ. Điện thoại chỉ gửi "mã truy cập cá nhân".
 *
 * Biến môi trường (Settings → Variables and Secrets):
 *   ANTHROPIC_API_KEY  (Secret)  – khóa Claude API của người quản trị
 *   ACCESS_CODES       (Secret)  – danh sách mã truy cập, dạng  "khach1:MA_BI_MAT_1,khach2:MA_BI_MAT_2"
 *   MODEL              (Text, tuỳ chọn) – mặc định claude-sonnet-5-5
 *   ALLOWED_ORIGINS    (Text, tuỳ chọn) – mặc định https://caddie.gieomamsuckhoe.com,https://nguyenducdungvn.github.io
 */
export default {
  async fetch(req, env) {
    const origins = (env.ALLOWED_ORIGINS || "https://caddie.gieomamsuckhoe.com,https://nguyenducdungvn.github.io").split(",").map(s => s.trim());
    const origin = req.headers.get("Origin") || "";
    const cors = {
      "Access-Control-Allow-Origin": origins.includes(origin) ? origin : origins[0],
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Vary": "Origin",
    };
    if (req.method === "OPTIONS") return new Response(null, { headers: cors });
    const url = new URL(req.url);
    if (req.method !== "POST" || url.pathname !== "/ask") return json({ error: "not_found" }, 404, cors);

    let body;
    try { body = await req.json(); } catch { return json({ error: "bad_json" }, 400, cors); }
    const codes = Object.fromEntries((env.ACCESS_CODES || "").split(",").map(x => x.split(":").map(s => s.trim())).filter(x => x[1]).map(x => [x[1], x[0]]));
    const who = codes[body.code];
    if (!who) return json({ error: "bad_code" }, 401, cors);

    const prompt = String(body.prompt || "").slice(0, 8000);
    const images = (Array.isArray(body.images) ? body.images : []).slice(0, 3);
    const content = images.map(b64 => ({ type: "image", source: { type: "base64", media_type: "image/jpeg", data: b64 } }));
    content.push({ type: "text", text: prompt + (body.json ? "\n\nChỉ trả về JSON hợp lệ, không thêm chữ nào khác." : "") });

    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "x-api-key": env.ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify({ model: env.MODEL || "claude-sonnet-5-5", max_tokens: 1500, messages: [{ role: "user", content }] }),
    });
    if (!r.ok) return json({ error: "upstream_" + r.status }, 502, cors);
    const d = await r.json();
    const text = (d.content || []).filter(c => c.type === "text").map(c => c.text).join("\n");
    console.log(JSON.stringify({ who, in: d.usage?.input_tokens, out: d.usage?.output_tokens })); // theo dõi chi phí, không ghi nội dung
    return json({ text }, 200, cors);
  },
};
function json(o, status, headers) { return new Response(JSON.stringify(o), { status, headers: { ...headers, "Content-Type": "application/json; charset=utf-8" } }); }
