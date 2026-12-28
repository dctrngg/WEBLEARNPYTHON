#!/usr/bin/env bash
set -euo pipefail

ZIP_PATH="${1:-$HOME/Downloads/goi_tra_cuu_tat_ca_lop.zip}"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
TARGET_DIR="$REPO_ROOT/public/tra-cuu-hk1"

if [[ ! -f "$ZIP_PATH" ]]; then
  echo "Không tìm thấy file ZIP: $ZIP_PATH"
  echo "Cách dùng: ./scripts/import_lookup_zip.sh /duong/dan/goi_tra_cuu_tat_ca_lop.zip"
  exit 1
fi

rm -rf "$TARGET_DIR"
mkdir -p "$TARGET_DIR"
unzip -q -o "$ZIP_PATH" -d "$TARGET_DIR"

if [[ ! -f "$TARGET_DIR/index.json" ]]; then
  echo "Lỗi: file ZIP không chứa index.json ở thư mục gốc."
  exit 1
fi

python3 - "$TARGET_DIR" <<'PYEOF'
import json, os, sys
target = sys.argv[1]
with open(os.path.join(target, "index.json"), encoding="utf-8") as f:
    m = json.load(f)
img_dir = os.path.join(target, "images")
img_count = len(os.listdir(img_dir)) if os.path.isdir(img_dir) else 0
classes = ", ".join(m.get("classes", []))
print(f"Đã nạp thành công gói tra cứu vào {target}")
print(f"  Kỳ thi: {m.get('examName', '')}")
print(f"  Số lớp: {len(m.get('classes', []))} ({classes})")
print(f"  Số bài: {len(m.get('records', []))} | Số ảnh: {img_count}")
PYEOF
