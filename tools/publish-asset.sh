#!/usr/bin/env bash
# ============================================================================
#  TRUSTEP JAPAN - 共通の部品（JS・CSS）を直したときの公開を、一度で済ませる
#  (tools/publish-asset.sh)
# ----------------------------------------------------------------------------
#  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
#  Generated with SoloptiLinkAI (c) SoloptiLink
#  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
# ----------------------------------------------------------------------------
#
#  ★なぜ要るか（2026-12-04）
#    assets/js/lead-form.js を直して公開したのに、画面の動きが変わりません。
#    このサーバーは前段でも中身を抱えているため、ファイルを差し替えただけでは
#    古いものが返り続けます。読み込み側のページに付けている印（?v=...）を
#    付け直して、そのページも一緒に公開しないと反映されません。
#
#    手順が3つに分かれていて、1つ飛ばすと「直したつもりで直っていない」
#    状態になります。実際に同じ日に2回はまりました。
#    そこで、3つを1つの命令にまとめました。
#
#  ★使い方
#      bash tools/publish-asset.sh assets/js/lead-form.js --dry   … 下見
#      bash tools/publish-asset.sh assets/js/lead-form.js         … 公開する
#
#  ★することの順番
#    1. 読み直しの印を付け直す（node tools/bust-asset-cache.mjs）
#    2. その部品を読み込んでいるページを探す
#    3. 部品と、そのページだけを公開する
#       （印の付け直しはサイト全体を書き換えるため、
#         関係ないページまで公開しないよう、ここで絞ります）
#    4. 公開先から取り直して、新しい中身が返るか確かめる
# ============================================================================
set -uo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT" || exit 1

ASSET="${1:-}"
DRY=""
for a in "$@"; do [ "$a" = "--dry" ] && DRY="1"; done

if [ -z "$ASSET" ] || [ ! -f "$ASSET" ]; then
  echo ""
  echo "  直した部品の場所を指定してください。"
  echo "    例: bash tools/publish-asset.sh assets/js/lead-form.js"
  echo ""
  exit 1
fi

BASE="$(basename "$ASSET")"

echo ""
echo "  共通の部品を公開します: $ASSET"
echo "  ─────────────────────────────────────────────"

# 1. 印を付け直す
echo "  1. 読み直しの印を付け直します"
node tools/bust-asset-cache.mjs >/dev/null 2>&1 || {
  echo "     ★印を付け直せませんでした。中止します。"; exit 1;
}
STAMP="$(grep -ho "${BASE}?v=[a-f0-9]*" ./*.html blog/*.html 2>/dev/null | head -1)"
echo "     いまの印: ${STAMP:-（印が見つかりません）}"

# 2. 読み込んでいるページを探す
PAGES="$(grep -l "$BASE" ./*.html blog/*.html 2>/dev/null | sed 's|^\./||' | sort -u)"
COUNT="$(echo "$PAGES" | grep -c . || true)"
echo "  2. この部品を読み込んでいるページ: ${COUNT}件"

if [ "$COUNT" = "0" ]; then
  echo "     読み込んでいるページがありません。部品だけ公開します。"
  PAGES=""
fi

# 2.5 安全の確認
#   このフォルダは複数の作業が同時に触ります。
#   印を付け直すと全ページが書き換わるため、そのまま公開すると
#   まだ確かめていない他の変更まで一緒に出てしまいます。
#   そこで「公開中のものと比べて、違いが印の行だけ」のページに絞ります。
echo "  2.5 公開中のものと比べ、違いが印だけのページに絞ります"
SAFE=""
HELD=""
for f in $PAGES; do
  diffout="$(curl -s --max-time 20 "https://trustep-japan.co.jp/$f" 2>/dev/null | diff - "$f" 2>/dev/null | grep '^[<>]' | grep -v "${BASE}?v=" | grep -c . || true)"
  if [ "$diffout" = "0" ]; then
    SAFE="$SAFE $f"
  else
    HELD="$HELD $f"
  fi
done
SAFE_N="$(echo "$SAFE" | wc -w | tr -d ' ')"
HELD_N="$(echo "$HELD" | wc -w | tr -d ' ')"
echo "     公開してよいページ : ${SAFE_N}件"
echo "     見送るページ       : ${HELD_N}件（印以外の違いがあります）"
if [ "$HELD_N" != "0" ]; then
  echo "$HELD" | tr ' ' '\n' | grep . | sed 's/^/       - /'
  echo "       ※ 他の作業の変更が混ざっている可能性があります。"
  echo "          中身を確かめてから、個別に公開してください。"
fi
PAGES="$SAFE"

# 3. 公開
if [ -n "$DRY" ]; then
  echo "  3. 下見だけです。公開していません（--dry）"
  echo ""
  echo "     公開するもの:"
  echo "       $ASSET"
  echo "$PAGES" | tr ' ' '\n' | grep . | sed 's/^/       /'
  echo ""
  exit 0
fi

echo "  3. 公開します"
# shellcheck disable=SC2086
bash deploy-selected.sh "$ASSET" $PAGES 2>&1 | tail -4

# 4. 確かめる
echo ""
echo "  4. 公開先から取り直して確かめます"
if [ -n "$STAMP" ]; then
  LIVE_SIZE="$(curl -s --max-time 25 "https://trustep-japan.co.jp/${ASSET#./}?${STAMP#*\?}" | wc -c | tr -d ' ')"
  LOCAL_SIZE="$(wc -c < "$ASSET" | tr -d ' ')"
  echo "     手元の大きさ : ${LOCAL_SIZE}"
  echo "     公開先の大きさ: ${LIVE_SIZE}"
  if [ "$LIVE_SIZE" = "$LOCAL_SIZE" ]; then
    echo "     ✓ 新しい中身が返っています"
  else
    echo "     ★まだ古い中身が返っています。少し時間をおいて、もう一度お試しください。"
  fi
fi
echo ""
