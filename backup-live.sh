#!/bin/bash
# ============================================================================
#  TRUSTEP JAPAN - 公開する前に、いまの本番の控えを取る
#  (backup-live.sh)
# ----------------------------------------------------------------------------
#  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
#  Generated with SoloptiLinkAI (c) SoloptiLink
#  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
# ----------------------------------------------------------------------------
#  ★なぜ要るか（2026-12-02）
#    deploy.sh は、本番のファイルを上書きします。上書きしたあとで
#    「前の状態に戻したい」と思っても、前の中身はもうどこにもありません。
#    （記録(git)にも、本番とまったく同じ状態は残っていません。
#      複数の作業が同時に動いているためです）
#
#    そこで、上書きする前に本番のページを丸ごと手元へ落としておきます。
#    戻したいときは、この控えのフォルダから送り直せば元に戻せます。
#
#  ★使い方
#      bash backup-live.sh
#
#    控えの置き場: backups/本番の控え_YYYY-MM-DD_HHMM/
#    （このフォルダは記録(git)の対象外です）
# ==========================================================================
set -u

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR" || exit 1

GREEN='\033[0;32m'; RED='\033[0;31m'; YELLOW='\033[1;33m'; NC='\033[0m'

CRED_FILE="$SCRIPT_DIR/.deploy-credentials"
if [ ! -f "$CRED_FILE" ]; then
    echo -e "${RED}接続情報（.deploy-credentials）が見つかりません。${NC}"
    exit 1
fi
# shellcheck source=/dev/null
. "$CRED_FILE"
for _v in FTP_HOST FTP_USER FTP_PASS FTP_DIR; do
    if [ -z "${!_v:-}" ]; then
        echo -e "${RED}接続情報の ${_v} が空です。${NC}"
        exit 1
    fi
done

STAMP="$(date +%Y-%m-%d_%H%M)"
DEST="backups/本番の控え_${STAMP}"
mkdir -p "$DEST"

echo ""
echo -e "${YELLOW}いまの本番の中身を、手元に控えます${NC}"
echo "  置き場: $DEST"
echo ""

# 落とすもの：表に出るページと、見た目・動きを決めるファイル
#   画像は大きく、上書きしても中身は変わらないため落としません。
for dir in "" industries grow grow/faq grow/blog blog; do
    label="${dir:-（いちばん上）}"
    printf "  %-16s " "$label"
    out="$DEST/${dir}"
    mkdir -p "$out"
    lftp -c "
set ssl:verify-certificate no
set ftp:passive-mode on
set net:timeout 30
set xfer:clobber on
open -u '${FTP_USER}','${FTP_PASS}' ${FTP_HOST}
cd ${FTP_DIR}${dir:+/$dir}
lcd $out
mget -c *.html *.css *.txt *.xml *.php
bye
" >/dev/null 2>&1
    n=$(find "$out" -maxdepth 1 -type f | wc -l | tr -d ' ')
    echo -e "${GREEN}${n} 件${NC}"
done

TOTAL=$(find "$DEST" -type f | wc -l | tr -d ' ')
SIZE=$(du -sh "$DEST" | awk '{print $1}')

echo ""
if [ "$TOTAL" -lt 50 ]; then
    echo -e "${RED}控えが ${TOTAL} 件しかありません。うまく落とせていない可能性があります。${NC}"
    echo -e "${RED}公開を進める前に、中身をご確認ください: $DEST${NC}"
    exit 1
fi
echo -e "${GREEN}✓ 控えを取りました（${TOTAL} 件・${SIZE}）${NC}"
echo "  戻したいときは、このフォルダの中身を送り直せば元に戻ります。"
echo ""
