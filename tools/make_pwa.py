#!/usr/bin/env python3
"""make_pwa.py – biến một web app (1 tệp HTML hoặc thư mục có index.html) thành PWA cài được trên iPhone/Android.
Tự nhận diện: tên, tên ngắn, mô tả, ngôn ngữ, màu chủ đạo, màu nền, biểu tượng (emoji/ảnh favicon/chữ cái), phiên bản, tài nguyên ngoài.
Dùng:  python3 make_pwa.py <app.html | thư_mục> --out <thư_mục_ra> [--name ..] [--short ..] [--color #hex] [--bg #hex]
                            [--emoji 🍲] [--icon logo.png] [--version 1.2.0] [--lang vi] [--no-banner] [--zip]
In ra JSON những gì đã nhận diện; tạo index.html, manifest.webmanifest, sw.js, icons/, _headers, HUONG_DAN_CAI_DAT.md (+ zip)."""
import argparse, base64, hashlib, html as H, json, os, re, shutil, sys, unicodedata, urllib.parse, zipfile

ap = argparse.ArgumentParser()
ap.add_argument('src'); ap.add_argument('--out', required=True)
for k in ['name', 'short', 'color', 'bg', 'emoji', 'icon', 'version', 'lang', 'desc']: ap.add_argument('--' + k)
ap.add_argument('--no-banner', action='store_true'); ap.add_argument('--zip', action='store_true')
A = ap.parse_args()

# ---------- đọc nguồn ----------
src = os.path.abspath(A.src)
if os.path.isdir(src):
    root = src; entry = next((f for f in ['index.html', 'index.htm'] if os.path.exists(os.path.join(src, f))), None)
    if not entry:
        hs = [f for f in os.listdir(src) if f.lower().endswith(('.html', '.htm'))]
        if len(hs) != 1: sys.exit('Không tìm thấy index.html trong thư mục (hoặc có nhiều tệp HTML) – hãy chỉ rõ tệp.')
        entry = hs[0]
else:
    root = os.path.dirname(src); entry = os.path.basename(src)
doc = open(os.path.join(root, entry), encoding='utf8', errors='replace').read()
single = not os.path.isdir(src)
# nội dung để nhận diện màu: trang chính + các tệp CSS cục bộ được liên kết
scan = doc
for href in re.findall(r'<link[^>]+href=["\']([^"\'?#]+\.css)', doc, re.I):
    p = os.path.join(root, href)
    if not href.startswith('http') and os.path.exists(p): scan += '\n' + open(p, encoding='utf8', errors='replace').read()
warn = []

def meta(name):
    m = re.search(r'<meta[^>]+(?:name|property)=["\']' + re.escape(name) + r'["\'][^>]*content=["\']([^"\']*)', doc, re.I) or \
        re.search(r'<meta[^>]+content=["\']([^"\']*)["\'][^>]*(?:name|property)=["\']' + re.escape(name) + r'["\']', doc, re.I)
    return H.unescape(m.group(1)).strip() if m else ''

# ---------- nhận diện ----------
title = H.unescape((re.search(r'<title[^>]*>(.*?)</title>', doc, re.I | re.S) or [None, ''])[1]).strip()
name = A.name or meta('application-name') or meta('og:title') or title or os.path.splitext(entry)[0]
name = re.sub(r'\s+', ' ', name)
def shorten(n):
    if len(n) <= 12: return n
    for sep in [' – ', ' - ', ' | ', ': ', ' · ']:
        if sep in n and len(n.split(sep)[0]) <= 15: return n.split(sep)[0]
    w = n.split(); s = []
    for x in w:
        if len(' '.join(s + [x])) > 12: break
        s.append(x)
    STOP = {'tại', 'của', 'cho', 'và', 'ở', 'với', 'the', 'of', 'for', 'and', 'at', 'in', 'to', 'a', 'an', '–', '-', '|'}
    while len(s) > 1 and s[-1].lower() in STOP: s.pop()
    return ' '.join(s) or n[:12]
short = A.short or meta('apple-mobile-web-app-title') or shorten(name)
desc = A.desc or meta('description') or meta('og:description') or name
lang = A.lang or (re.search(r'<html[^>]*\blang=["\']([\w-]+)', doc, re.I) or [None, ''])[1] or \
       ('vi' if re.search(r'[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]', doc[:200000], re.I) else 'en')
VI = lang.lower().startswith('vi')
HEX = r'#(?:[0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b'
def css_var(*names):
    for n in names:
        m = re.search(r'--' + n + r'\s*:\s*(' + HEX + ')', scan)
        if m: return m.group(1)
    return ''
color = A.color or meta('theme-color') or css_var('primary', 'brand', 'accent', 'red', 'main', 'theme', 'color-primary') or ''
if not color:
    cs = re.findall(HEX, scan[:300000]); cs = [c for c in cs if c.lower() not in ('#fff', '#ffffff', '#000', '#000000')]
    color = max(set(cs), key=cs.count) if cs else '#2F6B4F'
bg = A.bg or css_var('bg', 'background', 'surface-bg', 'body-bg') or \
     (re.search(r'body\s*\{[^}]*background(?:-color)?\s*:\s*(' + HEX + ')', scan) or [None, ''])[1] or '#FFFFFF'
def full(c):
    c = c.strip()
    return '#' + ''.join(ch * 2 for ch in c[1:]) if re.fullmatch(r'#[0-9a-fA-F]{3}', c) else c
color, bg = full(color), full(bg)
version = A.version or meta('version') or ''
if not version:
    for rx in [r'version\s*[:=]\s*["\'](\d+\.\d+(?:\.\d+)?)', r'[Pp]hiên bản\s*(\d+\.\d+(?:\.\d+)?)', r'\bv(\d+\.\d+\.\d+)\b', r'[Vv]ersion\s*(\d+\.\d+(?:\.\d+)?)']:
        m = re.search(rx, doc)
        if m: version = m.group(1); break
version = version or '1.0.0'

# biểu tượng: --icon ảnh > apple-touch-icon/favicon ảnh > emoji trong favicon SVG > --emoji > emoji đầu tiên ở tiêu đề/logo > chữ cái đầu
icon_img = None; emoji = A.emoji or ''
def emoji_in(s):
    for ch in s:
        if ord(ch) > 0x2600 and unicodedata.category(ch) == 'So': return ch
    return ''
if A.icon: icon_img = os.path.abspath(A.icon)
if not icon_img and not emoji:
    for rel in ['apple-touch-icon', 'icon', 'shortcut icon']:
        m = re.search(r'<link[^>]+rel=["\']' + rel + r'["\'][^>]*href=(["\'])(.*?)\1', doc, re.I | re.S) or \
            re.search(r'<link[^>]+href=(["\'])(.*?)\1[^>]*rel=["\']' + rel + r'["\']', doc, re.I | re.S)
        if not m: continue
        href = H.unescape(m.group(2))
        if href.startswith('data:image/svg'):
            svg = urllib.parse.unquote(href.split(',', 1)[1]) if ';base64,' not in href else base64.b64decode(href.split(',', 1)[1]).decode('utf8', 'ignore')
            t = re.search(r'<text[^>]*>(.*?)</text>', svg, re.S)
            if t and emoji_in(t.group(1)): emoji = emoji_in(t.group(1)); break
        elif href.startswith('data:image/'):
            import io; icon_img = io.BytesIO(base64.b64decode(href.split(',', 1)[1])); break
        elif not href.startswith('http'):
            p = os.path.join(root, href.split('?')[0])
            if os.path.exists(p) and not p.endswith('.svg'): icon_img = p; break
if not icon_img and not emoji:
    brand = ' '.join(re.findall(r'class=["\'][^"\']*(?:logo|brand)[^"\']*["\'][^>]*>([^<]{1,8})<', doc)[:3])
    emoji = emoji_in(brand) or emoji_in(title) or emoji_in(name)
letter = '' if (icon_img or emoji) else (re.sub(r'[^\w]', '', name)[:1] or 'A').upper()

# tài nguyên ngoài (CDN, font…)
ext = sorted(set(re.findall(r'(?:src|href)=["\'](https?://[^"\']+)', doc)) | set(re.findall(r'@import\s+url\(["\']?(https?://[^)"\']+)', doc)))
ext = [u for u in ext if not re.search(r'\.(html?|php)(\?|$)|/$', u) or 'fonts.googleapis' in u]
if ext: warn.append(('Có %d tài nguyên tải từ mạng ngoài (CDN/font). Service worker sẽ lưu chúng ở lần mở đầu tiên khi có mạng; nên nhúng thẳng vào app nếu được.' if VI else '%d external resources will be cached at first online load.') % len(ext))
if re.search(r'fetch\(\s*["\']https?://|XMLHttpRequest|wss?://', doc): warn.append('App có gọi API/mạng ngoài – phần đó sẽ không chạy khi offline.' if VI else 'App calls network APIs – those parts will not work offline.')
if 'serviceWorker.register' in doc: warn.append('Tệp gốc đã đăng ký service worker riêng – đã thay bằng sw.js mới.' if VI else 'Existing service worker registration replaced.')

# ---------- tạo thư mục ra ----------
out = os.path.abspath(A.out)
if os.path.exists(out): shutil.rmtree(out)
if single: os.makedirs(out)
else: shutil.copytree(root, out, ignore=shutil.ignore_patterns('.git', 'node_modules', '__pycache__', '*.zip', 'sw.js', 'manifest.webmanifest', 'manifest.json'))
os.makedirs(os.path.join(out, 'icons'), exist_ok=True)

# ---------- biểu tượng ----------
from PIL import Image, ImageDraw, ImageFont
def rgb(h): h = h.lstrip('#'); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))
C = rgb(color)
def find_font(cands):
    for f in cands:
        if os.path.exists(f): return f
    return None
EMOJI_FONT = find_font(['/usr/share/fonts/truetype/noto/NotoColorEmoji.ttf', '/usr/share/fonts/noto/NotoColorEmoji.ttf', '/System/Library/Fonts/Apple Color Emoji.ttc'])
TEXT_FONT = find_font(['/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf', '/usr/share/fonts/truetype/crosextra/Carlito-Bold.ttf'])
if emoji and not EMOJI_FONT: warn.append('Không có font emoji – dùng chữ cái thay biểu tượng.' if VI else 'No emoji font – using a letter.'); letter = (re.sub(r'[^\w]', '', name)[:1] or 'A').upper(); emoji = ''
def glyph():
    if icon_img: return Image.open(icon_img).convert('RGBA')
    if emoji:
        f = ImageFont.truetype(EMOJI_FONT, 109); e = Image.new('RGBA', (160, 160), (0, 0, 0, 0))
        ImageDraw.Draw(e).text((0, 0), emoji, font=f, embedded_color=True); return e.crop(e.getbbox())
    f = ImageFont.truetype(TEXT_FONT, 300) if TEXT_FONT else ImageFont.load_default()
    e = Image.new('RGBA', (400, 400), (0, 0, 0, 0)); ImageDraw.Draw(e).text((20, 20), letter, font=f, fill=(255, 255, 255, 255)); return e.crop(e.getbbox())
G = glyph()
def icon(size, maskable=False):
    full_bleed = icon_img and not maskable
    im = Image.new('RGBA', (size, size), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    if maskable or not icon_img: (d.rectangle if maskable else lambda b, fill: d.rounded_rectangle(b, radius=int(size * .22), fill=fill))([0, 0, size - 1, size - 1], fill=C + (255,))
    k = (1.0 if full_bleed else (0.5 if maskable else 0.62)) * size / max(G.size)
    g = G.resize((max(1, int(G.width * k)), max(1, int(G.height * k))), Image.LANCZOS)
    im.alpha_composite(g, ((size - g.width) // 2, (size - g.height) // 2)); return im
icon(180, True).convert('RGB').save(os.path.join(out, 'icons', 'apple-touch-icon.png'))
for s in (192, 512): icon(s).save(os.path.join(out, 'icons', f'icon-{s}.png'))
icon(512, True).save(os.path.join(out, 'icons', 'icon-512-maskable.png'))
icon(32).save(os.path.join(out, 'icons', 'favicon-32.png'))

# ---------- manifest ----------
manifest = {"name": name, "short_name": short, "description": desc, "lang": lang, "start_url": "./", "scope": "./", "display": "standalone",
            "orientation": "any", "background_color": bg, "theme_color": color,
            "icons": [{"src": "icons/icon-192.png", "sizes": "192x192", "type": "image/png"}, {"src": "icons/icon-512.png", "sizes": "512x512", "type": "image/png"},
                      {"src": "icons/icon-512-maskable.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"}]}
json.dump(manifest, open(os.path.join(out, 'manifest.webmanifest'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)

# ---------- trang chính ----------
NEW = 'index.html'
headtags = f'''<link rel="manifest" href="manifest.webmanifest">
<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<meta name="apple-mobile-web-app-title" content="{H.escape(short)}">
'''
d2 = re.sub(r'<link[^>]+rel=["\'](?:manifest|apple-touch-icon)["\'][^>]*>\s*', '', doc, flags=re.I)
d2 = re.sub(r'<meta[^>]+name=["\'](?:apple-mobile-web-app-[\w-]+|mobile-web-app-capable)["\'][^>]*>\s*', '', d2, flags=re.I)
if not re.search(r'<meta[^>]+name=["\']theme-color', d2, re.I): headtags += f'<meta name="theme-color" content="{color}">\n'
if not re.search(r'<link[^>]+rel=["\'](?:shortcut )?icon', d2, re.I): headtags += '<link rel="icon" href="icons/favicon-32.png">\n'
vp = re.search(r'<meta[^>]+name=["\']viewport["\'][^>]*>', d2, re.I)
if not vp: headtags = '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n' + headtags
elif 'viewport-fit' not in vp.group(0): d2 = d2.replace(vp.group(0), re.sub(r'content=(["\'])', r'content=\1viewport-fit=cover,', vp.group(0), count=1))
if not re.search(r'<meta[^>]+charset', d2, re.I): headtags = '<meta charset="utf-8">\n' + headtags
d2 = re.sub(r'(</head>)', headtags + r'\1', d2, count=1, flags=re.I) if re.search('</head>', d2, re.I) else headtags + d2
T = {'title': 'Cài lên điện thoại' if VI else 'Install this app', 'ios': ('Bấm <b>Chia sẻ</b> rồi chọn <b>Thêm vào MH chính</b> để mở như app và dùng offline.' if VI else 'Tap <b>Share</b> then <b>Add to Home Screen</b> to use it like an app, offline.'),
     'and': ('Bấm <b>Cài đặt</b> để thêm vào màn hình chính và dùng offline.' if VI else 'Tap <b>Install</b> to add it to your home screen and use it offline.'), 'btn': 'Cài đặt' if VI else 'Install', 'x': 'Ẩn' if VI else 'Hide'}
KEYH = 'pwa-hide-' + re.sub(r'\W+', '-', short.lower())
banner = '' if A.no_banner else f"""<script>(function(){{try{{var st=navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;if(st||!/^https?:/.test(location.protocol))return;var h;try{{h=localStorage.getItem('{KEYH}')}}catch(e){{}}if(h)return;
var ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1),dp=null;
function show(){{if(document.getElementById('pwa-tip'))return;var d=document.createElement('div');d.id='pwa-tip';d.setAttribute('role','dialog');
d.style.cssText='position:fixed;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;background:#fff;color:#222;border-radius:14px;box-shadow:0 6px 24px rgba(0,0,0,.25);padding:12px 14px;font:15px/1.45 system-ui,-apple-system,sans-serif;display:flex;gap:10px;align-items:center;border-left:6px solid {color}';
d.innerHTML='<img src="icons/icon-192.png" alt="" style="width:40px;height:40px;border-radius:9px"><div style="flex:1"><b>{T['title']}</b><br><span>'+(ios?'{T['ios']}':'{T['and']}')+'</span></div>'+(dp?'<button id="pwa-in" style="border:0;background:{color};color:#fff;border-radius:999px;padding:8px 12px;font:inherit">{T['btn']}</button>':'')+'<button id="pwa-x" aria-label="{T['x']}" style="border:0;background:none;font-size:20px;color:#888">✕</button>';
document.body.appendChild(d);document.getElementById('pwa-x').onclick=function(){{d.remove();try{{localStorage.setItem('{KEYH}','1')}}catch(e){{}}}};
var b=document.getElementById('pwa-in');if(b)b.onclick=function(){{dp.prompt();dp.userChoice.finally(function(){{d.remove()}})}}}}
addEventListener('beforeinstallprompt',function(e){{e.preventDefault();dp=e;var o=document.getElementById('pwa-tip');if(o)o.remove();show()}});
if(ios)addEventListener('load',function(){{setTimeout(show,2500)}})}}catch(e){{}}}})();</script>
"""
reg = "<script>if('serviceWorker' in navigator&&/^https?:/.test(location.protocol)){addEventListener('load',function(){navigator.serviceWorker.register('sw.js').catch(function(){})})}</script>\n"
d2 = re.sub(r'(</body>)', reg + banner + r'\1', d2, count=1, flags=re.I) if re.search('</body>', d2, re.I) else d2 + reg + banner
if not single and entry != NEW and os.path.exists(os.path.join(out, entry)): os.remove(os.path.join(out, entry))
open(os.path.join(out, NEW), 'w', encoding='utf8').write(d2)

# ---------- service worker ----------
files = []
for dp_, dn, fn in os.walk(out):
    for f in fn:
        rel = os.path.relpath(os.path.join(dp_, f), out).replace(os.sep, '/')
        if rel in ('sw.js', '_headers') or rel.endswith(('.md', '.zip', '.map')) or os.path.getsize(os.path.join(dp_, f)) > 30_000_000: continue
        files.append('./' + rel)
files = ['./'] + sorted(files)
h = hashlib.sha1()
for f in files[1:]: h.update(open(os.path.join(out, f[2:]), 'rb').read())
slug = re.sub(r'[^a-z0-9]+', '-', unicodedata.normalize('NFKD', short.lower()).encode('ascii', 'ignore').decode()).strip('-') or 'app'
cache = f'{slug}-v{version}-{h.hexdigest()[:8]}'
open(os.path.join(out, 'sw.js'), 'w', encoding='utf8').write(f"""/* {name} – service worker (tạo bởi make_pwa.py): lưu app vào máy để chạy offline */
const CACHE = '{cache}';
const FILES = {json.dumps(files, ensure_ascii=False)};
self.addEventListener('install', e => {{ e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); }});
self.addEventListener('activate', e => {{ e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); }});
self.addEventListener('fetch', e => {{
  const req = e.request; if (req.method !== 'GET' || !/^https?:/.test(req.url)) return;
  e.respondWith(caches.match(req, {{ ignoreSearch: new URL(req.url).origin === location.origin }}).then(hit => hit || fetch(req).then(res => {{
    if (res && (res.ok || res.type === 'opaque')) {{ const cp = res.clone(); caches.open(CACHE).then(c => c.put(req, cp)); }}
    return res;
  }}).catch(() => req.mode === 'navigate' ? caches.match('./index.html') : Response.error())));
}});
""")
open(os.path.join(out, '_headers'), 'w').write('/sw.js\n  Cache-Control: no-cache\n/index.html\n  Cache-Control: no-cache\n/manifest.webmanifest\n  Cache-Control: no-cache\n')

# ---------- hướng dẫn ----------
G1 = f"""# {name} – cài lên iPhone / Android (PWA)

Phiên bản {version}. Thư mục này là app hoàn chỉnh: chỉ cần đưa **cả thư mục** lên một hosting tĩnh có **https**, rồi mở bằng trình duyệt điện thoại và thêm vào màn hình chính.

## 1. Đưa lên web (chọn một cách)
**Netlify Drop (dễ nhất):** giải nén zip → trên máy tính mở https://app.netlify.com/drop → kéo thả **thư mục** (không thả tệp zip) → đăng nhập tài khoản miễn phí và bấm **claim** để trang không bị xóa → ghi lại địa chỉ `https://….netlify.app`.
**GitHub Pages:** tải toàn bộ tệp lên một repository → Settings → Pages → Deploy from a branch → `main` / root.
Hosting tĩnh khác (Cloudflare Pages, Vercel, máy chủ riêng) đều được, miễn là có https.

## 2. Cài lên điện thoại
- **iPhone/iPad:** mở địa chỉ bằng **Safari** (lần đầu cần mạng) → nút **Chia sẻ** → **Thêm vào MH chính** → **Thêm**.
- **Android:** mở bằng **Chrome** → bấm **Cài đặt** trên thông báo hiện ra, hoặc menu ⋮ → **Cài đặt ứng dụng** / **Thêm vào màn hình chính**.
Sau lần mở đầu tiên, app chạy toàn màn hình và dùng được khi mất mạng.

## 3. Cập nhật
Thay toàn bộ tệp trên hosting bằng bản mới (chạy lại make_pwa.py – tên bộ nhớ đệm tự đổi theo nội dung). Trên điện thoại: mở app khi có mạng, đóng hẳn rồi mở lại.

## 4. Lưu ý
- Dữ liệu app lưu trong trình duyệt **trên từng máy**; xóa biểu tượng app có thể xóa luôn dữ liệu – hãy sao lưu nếu app có chức năng xuất dữ liệu.
- Phải mở qua **https**; mở tệp index.html trực tiếp trong app Tệp/Files sẽ không chạy.
- Tệp `_headers` dành cho Netlify (giúp cập nhật nhanh); hosting khác có thể bỏ qua.
""" if VI else f"""# {name} – install on iPhone / Android (PWA)

Version {version}. Upload the **whole folder** to any static https host (Netlify Drop: https://app.netlify.com/drop, GitHub Pages, Cloudflare Pages…).
- iPhone: open in **Safari** → **Share** → **Add to Home Screen**.
- Android: open in **Chrome** → **Install app**.
Works offline after the first online visit. To update: re-run make_pwa.py and replace the files; reopen the app online once.
Data is stored per device in the browser. Must be served over https.
"""
if warn: G1 += ('\n## Cảnh báo khi đóng gói\n' if VI else '\n## Packaging warnings\n') + ''.join(f'- {w}\n' for w in warn)
open(os.path.join(out, 'HUONG_DAN_CAI_DAT.md' if VI else 'INSTALL.md'), 'w', encoding='utf8').write(G1)

zp = ''
if A.zip:
    base = os.path.basename(out.rstrip('/')); zp = os.path.join(os.path.dirname(out), f'{base}_v{version}.zip')
    with zipfile.ZipFile(zp, 'w', zipfile.ZIP_DEFLATED) as z:
        for dp_, dn, fn in os.walk(out):
            for f in fn: p = os.path.join(dp_, f); z.write(p, os.path.join(base, os.path.relpath(p, out)))
print(json.dumps({'name': name, 'short_name': short, 'lang': lang, 'theme_color': color, 'background': bg, 'version': version,
                  'icon': 'image' if icon_img else ('emoji ' + emoji if emoji else 'letter ' + letter), 'external': ext[:10], 'files_cached': len(files),
                  'cache': cache, 'out': out, 'zip': zp, 'warnings': warn}, ensure_ascii=False, indent=1))
