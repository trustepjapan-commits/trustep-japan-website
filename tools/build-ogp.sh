#!/bin/bash
# ============================================
# SNSシェア画像（OGP）をまとめて作り直す
#
# assets/ogp/*.html を 1200x630 の PNG にして assets/images/ に置く。
# 文言を変えたいときは assets/ogp/ の該当 HTML を直してから、これを実行する。
#
# 使い方: bash tools/build-ogp.sh            （全部作り直す）
#         bash tools/build-ogp.sh ai-training （1枚だけ）
# ============================================
set -u
SCRIPT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
cd "$SCRIPT_DIR" || exit 1

CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
SRC_DIR="assets/ogp"
OUT_DIR="assets/images"

GREEN='\033[0;32m'; RED='\033[0;31m'; NC='\033[0m'

[ -x "$CHROME" ] || { echo -e "${RED}Google Chrome が見つかりません: $CHROME${NC}"; exit 1; }
mkdir -p "$OUT_DIR"

if [ $# -gt 0 ]; then
    TARGETS=("$@")
else
    TARGETS=()
    for f in "$SRC_DIR"/*.html; do
        b="$(basename "$f" .html)"
        TARGETS+=("$b")
    done
fi

FAILED=0
for name in "${TARGETS[@]}"; do
    src="$SRC_DIR/${name}.html"
    out="$OUT_DIR/ogp-${name}.png"
    if [ ! -f "$src" ]; then
        echo -e "${RED}  ✗ もとのファイルがありません: $src${NC}"; FAILED=$((FAILED+1)); continue
    fi

    # 文字の形を取りに行くので、読み込みを待つ時間を長めに取る
    "$CHROME" --headless=new --disable-gpu --hide-scrollbars \
        --screenshot="$out" --window-size=1200,630 \
        --virtual-time-budget=8000 "file://$SCRIPT_DIR/$src" >/dev/null 2>&1

    if [ ! -f "$out" ]; then
        echo -e "${RED}  ✗ ${name}: 画像を作れませんでした${NC}"; FAILED=$((FAILED+1)); continue
    fi

    # そのままだと 400KB 近くなるので、見た目を変えずに軽くする
    python3 - "$out" <<'PY' 2>/dev/null
import sys
try:
    from PIL import Image
    p = sys.argv[1]
    Image.open(p).convert('RGB').save(p, 'PNG', optimize=True)
except Exception:
    pass
PY

    size=$(wc -c < "$out" | tr -d ' ')
    dim=$(sips -g pixelWidth -g pixelHeight "$out" 2>/dev/null | awk '/pixel/{printf "%s", $2"x"} END{print ""}' | sed 's/x$//')
    if [ "$dim" = "1200x630" ]; then
        echo -e "${GREEN}  ✓ ${out} (${dim} / ${size}B)${NC}"
    else
        echo -e "${RED}  ✗ ${out} の寸法が ${dim} です（1200x630 のはず）${NC}"; FAILED=$((FAILED+1))
    fi
done

echo ""
if [ "$FAILED" -eq 0 ]; then
    echo -e "${GREEN}すべて作成しました。公開するには deploy-selected.sh に渡してください。${NC}"
else
    echo -e "${RED}${FAILED} 件が作れませんでした。${NC}"
fi
exit "$FAILED"
