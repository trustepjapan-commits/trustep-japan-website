#!/usr/bin/env bash
# ============================================================================
#  TRUSTEP JAPAN - 公開先にたまっている自社の記録を、手元へ取り寄せる
#  (tools/fetch-access-log.sh)
# ----------------------------------------------------------------------------
#  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
#  Generated with SoloptiLinkAI (c) SoloptiLink
#  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
# ----------------------------------------------------------------------------
#
#  ★なぜ要るか（2026-12-04）
#    記録は公開先のサーバーにたまり続けますが、手元の控えは
#    11月24日で止まっていました。古い控えを見て「数字が無い」と
#    判断しかけたため、取り寄せる手順を命令にしました。
#
#  ★使い方
#      bash tools/fetch-access-log.sh          … 今月と先月を取り寄せる
#      bash tools/fetch-access-log.sh 2026-10  … 月を指定して取り寄せる
#
#    取り寄せたあとは、次でまとめを見られます。
#      node tools/access-summary.mjs
#
#  ★注意
#    記録には、どのページがいつ見られたかが入っています。
#    公開するフォルダの中に置きますが、サーバー側で外から読めないように
#    してあります（robots.txt でも除いています）。
#    取り寄せたファイルを、ほかの場所へ持ち出さないでください。
# ============================================================================
set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
CRED_FILE="$SCRIPT_DIR/.deploy-credentials"

if [ ! -r "$CRED_FILE" ]; then
  echo ""
  echo "  公開先への接続の情報が見つかりません: .deploy-credentials"
  echo ""
  exit 1
fi

set -a
# shellcheck disable=SC1090
. "$CRED_FILE"
set +a

for _v in FTP_HOST FTP_USER FTP_PASS FTP_DIR; do
  if [ -z "${!_v:-}" ]; then
    echo ""
    echo "  接続の情報に $_v がありません。"
    echo ""
    exit 1
  fi
done

if ! command -v lftp >/dev/null 2>&1; then
  echo ""
  echo "  lftp が入っていません。公開の命令と同じ道具です。"
  echo "  入れ方: brew install lftp"
  echo ""
  exit 1
fi

mkdir -p "$SCRIPT_DIR/access-log"

if [ "$#" -ge 1 ]; then
  MONTHS="$1"
else
  # 今月と先月。月をまたいだ直後でも、前の月の分を取りこぼさないため。
  MONTHS="$(date +%Y-%m) $(date -v-1m +%Y-%m 2>/dev/null || date -d 'last month' +%Y-%m)"
fi

echo ""
echo "  公開先から記録を取り寄せます: $MONTHS"
echo ""

for m in $MONTHS; do
  lftp -c "
set ssl:verify-certificate no
set ftp:passive-mode on
set xfer:clobber on
open -u '${FTP_USER}','${FTP_PASS}' ${FTP_HOST}
cd ${FTP_DIR}/access-log
get ${m}.csv -o ${SCRIPT_DIR}/access-log/${m}.csv
" >/dev/null 2>&1

  if [ -s "$SCRIPT_DIR/access-log/${m}.csv" ]; then
    lines=$(wc -l < "$SCRIPT_DIR/access-log/${m}.csv" | tr -d ' ')
    echo "  ✓ ${m}.csv  ${lines} 行"
  else
    echo "  － ${m}.csv  公開先にありませんでした（その月の記録がまだ無い場合もあります）"
  fi
done

echo ""
echo "  まとめを見るには:"
echo "    node tools/access-summary.mjs"
echo ""
