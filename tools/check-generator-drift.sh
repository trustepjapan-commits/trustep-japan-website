#!/usr/bin/env bash
# ============================================================================
#  TRUSTEP JAPAN - 生成元と、いま公開しているページがどれだけ離れたかを測る
#  (tools/check-generator-drift.sh)
# ----------------------------------------------------------------------------
#  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
#  Generated with SoloptiLinkAI (c) SoloptiLink
#  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
# ----------------------------------------------------------------------------
#
#  ★なぜ要るか（2026-12-06）
#    生成元のあるページを手で直すと、次の作り直しで消えます。
#    実際に、募集ページへ足した相談フォームが丸ごと消えていました。
#
#    逆の困りごともあります。フランチャイズのページを作り直したら、
#    いま公開しているものと 439 行も違いました。
#    つまり、公開しているページは、いまの生成元から作られたものではありません。
#    この状態だと、誰かが何気なく作り直した瞬間に、ページが大きく変わります。
#
#    どのページがどれだけ離れているかを、先に知っておくための道具です。
#
#  ★すること
#    生成元を動かして出来上がりを作り、公開中のものと比べ、元に戻します。
#    ページは必ず元の中身に戻します（測るだけで、何も変えません）。
#
#  ★使い方
#      bash tools/check-generator-drift.sh
# ============================================================================
set -uo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT" || exit 1
SITE="https://trustep-japan.co.jp"

# 生成元 と 書き出し先 の対
PAIRS="
tools/build-ai-komon.mjs|ai-komon.html
tools/build-fde-lp.mjs|fde-lp.html
tools/build-grow-lp.mjs|grow/index.html
tools/build-compare-lp.mjs|fde-compare.html
tools/build-oem-lp.mjs|fde-oem-lp.html
tools/build-partner-lp.mjs|fde-partner-lp.html
tools/build-tokushoho.mjs|tokushoho.html
tools/build-fde-engineer-lp.mjs|fde-engineer-lp.html
"

echo ""
echo "  生成元と、公開しているページの離れ具合"
echo "  ─────────────────────────────────────────────"
echo "  （測るだけです。ページは必ず元に戻します）"
echo ""

TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

for pair in $PAIRS; do
  gen="${pair%%|*}"
  out="${pair##*|}"
  [ -f "$gen" ] || { printf "  %-26s 生成元が見つかりません\n" "$out"; continue; }
  [ -f "$out" ] || { printf "  %-26s ページが見つかりません\n" "$out"; continue; }

  keep="$TMP/$(echo "$out" | tr '/' '_')"
  cp "$out" "$keep"

  if ! node "$gen" >/dev/null 2>&1; then
    cp "$keep" "$out"
    printf "  %-26s 生成元が動きませんでした（ページは元のまま）\n" "$out"
    continue
  fi

  n="$(curl -s --max-time 20 "$SITE/$out" 2>/dev/null \
       | diff - "$out" 2>/dev/null \
       | grep '^[<>]' | grep -vE '\?v=[a-f0-9]{6,}' | grep -c . || true)"

  cp "$keep" "$out"   # かならず元に戻す

  if [ "${n:-0}" = "0" ]; then
    printf "  %-26s 一致（作り直しても変わりません）\n" "$out"
  else
    printf "  %-26s %s 行ちがいます\n" "$out" "$n"
  fi
done

echo ""
echo "  行数が大きいページは、誰かが作り直した瞬間に大きく変わります。"
echo "  公開しているものと生成元の、どちらを正とするかを決めてください。"
echo ""
