#!/usr/bin/env python3
"""Dựng Smart Personal Caddie từ mã chung src/ (đồng bộ từ repo ptc-golf-caddie) + lớp thương hiệu brand/.
Dùng: python3 build.py 1.0.0
Cập nhật tính năng mới từ PHATECO: chép src/ của ptc-golf-caddie sang đây (tools/sync_from_ptc.sh) rồi dựng lại."""
import subprocess, sys, os, shutil, re, json
V = sys.argv[1] if len(sys.argv) > 1 else "1.0.0"
NAME, SHORT, DOMAIN = "Smart Personal Caddie", "Smart Caddie", "caddie.gieomamsuckhoe.com"
SRC = [("/*COURSES*/", "src/courses.js"), ("/*SAMPLES*/", None), ("/*QR*/", "src/vendor/qrcode-generator-1.4.4.min.js"),
       ("/*APP*/", "src/app.js"), ("/*FEAT*/", "src/features.js"), ("/*V4*/", "src/v4.js"), ("/*V5*/", "src/v5.js"),
       ("/*V6*/", "src/v6.js"), ("/*V7*/", "src/v7.js"), ("/*V8*/", "src/v8.js"), ("/*V9*/", "src/v9.js"), ("/*V10*/", "src/v10.js")]
h = open("src/shell.html", encoding="utf8").read()
for k, f in SRC:
    # Không đưa bảng điểm thật (tên người PHATECO) vào bản cho khách ngoài
    code = "var N=null;var SAMPLE_ROUNDS=[];" if f is None else open(f, encoding="utf8").read()
    h = h.replace(k, code, 1)
tpl = open("brand/logo_tpl.txt", encoding="utf8").read()
smart = open("brand/smart.js", encoding="utf8").read().replace('/*LOGO_TPL*/""', json.dumps(tpl))
smart += "\n" + open("brand/v9s.js", encoding="utf8").read()
h = h.replace("</script></body>", smart + "\n</script></body>", 1)

# Đổi thương hiệu & xưng hô (sếp → bạn)
REP = [("PHATECO Golf Caddie", NAME), ("PHATECO Caddie", SHORT), ("Caddie riêng của sếp", "Caddie golf riêng của bạn"),
       ("phateco-gc-v2", "smart-caddie-v1"), ("phateco-golf-saoluu-", "smart-caddie-saoluu-"),
       ("@phateco.com", ""), ("máy chủ riêng của PHATECO", "máy chủ riêng"), ("https://ai.golf.phateco.vn", "https://…"),
       ("anh Dũng cấp", "được cấp"), ("anh Dũng", "Dũng"), ("liên hệ người quản trị", "liên hệ Dũng – 0983 041 223"), ('var SAMPLE_ME="Tùng"', 'var SAMPLE_ME=""'), ('u.with=["Ngư","Hải"]', "u.with=u.with")]
for a, b in REP: h = h.replace(a, b)
h = re.sub(r"\bcác sếp\b", "các bạn", h)
h = h.replace("__VER__", V)
h = h.replace("Sếp", "Bạn").replace("sếp", "bạn")
# Lớp dịch tiếng Anh: chèn SAU khi đổi xưng hô để từ điển khớp đúng chữ hiển thị
i18n = open("brand/i18n.js", encoding="utf8").read().replace('/*EN_TSV*/""', json.dumps(open("brand/en.tsv", encoding="utf8").read(), ensure_ascii=False))
h = h.replace("</script></body>", i18n + "\n</script></body>", 1)
h = h.replace("<title>%s</title>" % NAME, '<title>%s</title>\n<meta name="description" content="Caddie thông minh của riêng bạn – ghi điểm, tư vấn từng lỗ, phân tích phong độ, sân golf, túi gậy.">' % NAME, 1)
if "PHATECO" in h:
    left = sorted(set(re.findall(r".{0,30}PHATECO.{0,30}", h)))
    print("CẢNH BÁO còn chữ PHATECO:", left[:10])

os.makedirs("build", exist_ok=True); open("build/app.html", "w", encoding="utf8").write(h)
subprocess.run([sys.executable, "-I", "tools/make_pwa.py", "build/app.html", "--out", "build/pwa", "--name", NAME, "--short", "Smart Golf",
                "--color", "#0E5A4F", "--bg", "#F2F5FA", "--icon", "brand/logo.png", "--version", V, "--lang", "vi"], check=True)
for f in ["index.html", "manifest.webmanifest", "sw.js", "_headers"]:
    if os.path.exists(os.path.join("build/pwa", f)): shutil.copy(os.path.join("build/pwa", f), f)
if os.path.isdir("icons"): shutil.rmtree("icons")
shutil.copytree("build/pwa/icons", "icons")
open("CNAME", "w").write(DOMAIN + "\n"); open(".nojekyll", "w").write("")
print("Xong – %s %s sẵn sàng ở gốc repo (tên miền %s)" % (NAME, V, DOMAIN))
