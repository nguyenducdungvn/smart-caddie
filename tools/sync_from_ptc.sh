#!/bin/sh
# Lấy mã chung mới nhất từ repo PHATECO rồi dựng lại Smart Caddie.
# Dùng: sh tools/sync_from_ptc.sh ../ptc-golf-caddie 1.0.1
set -e
PTC=${1:-../ptc-golf-caddie}; V=${2:-1.0.1}
rm -rf src && cp -r "$PTC/src" src && cp "$PTC/tools/make_pwa.py" tools/
echo "Nếu PHATECO có thêm tệp src/vN.js mới: thêm vào danh sách SRC trong build.py và dấu /*VN*/ có sẵn trong src/shell.html."
python3 build.py "$V"
