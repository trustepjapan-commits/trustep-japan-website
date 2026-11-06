#!/bin/bash
# ============================================
# TRUSTEP JAPAN - 指定したファイルだけを公開する
#
# deploy.sh は作業フォルダの主要ファイルをまとめて送るため、
# 別の作業で直したファイルまで一緒に本番へ上がってしまう。
# このスクリプトは、引数で渡したファイルだけを送る。
# 転送のしかた（送信 → サイズ照合 → 合わなければ再送）は deploy.sh と同じ。
#
# 使い方: bash deploy-selected.sh <ファイル> [<ファイル> ...]
#   サブフォルダのファイルは、そのままの相対パスで渡す（例: blog/xxx.html）
# ============================================

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$SCRIPT_DIR" || { echo "ERROR: Cannot access $SCRIPT_DIR"; exit 1; }

CRED_FILE="$SCRIPT_DIR/.deploy-credentials"
[ -f "$CRED_FILE" ] || { echo "ERROR: 接続情報ファイルがありません: $CRED_FILE"; exit 1; }
# shellcheck source=/dev/null
. "$CRED_FILE"
for _v in FTP_HOST FTP_USER FTP_PASS FTP_DIR; do
    [ -n "$(eval "printf '%s' \"\${$_v:-}\"")" ] || { echo "ERROR: $CRED_FILE に $_v がありません。"; exit 1; }
done
unset _v

GREEN='\033[0;32m'; YELLOW='\033[1;33m'; RED='\033[0;31m'; NC='\033[0m'

remote_size() {
    local rf="$1" subdir="${2:-}"
    lftp -c "
set ssl:verify-certificate no
set ftp:passive-mode on
open -u '${FTP_USER}','${FTP_PASS}' ${FTP_HOST}
cd ${FTP_DIR}${subdir}
ls $rf
bye
" 2>/dev/null | awk '{print $5}' | tail -1
}

# 名前を変えて送るときは必ず -o を使う（lftp の put は並べたぶんだけ送る書き方のため）
vput() {
    local lf="$1" subdir="${2:-}" rf="${3:-$(basename "$1")}"
    [ -f "$lf" ] || { echo -e "${RED}  欠落: $lf${NC}"; return 1; }
    local localsize; localsize=$(wc -c < "$lf" | tr -d ' ')
    local tries=0 mode="put"
    while [ $tries -lt 25 ]; do
        tries=$((tries+1))
        lftp -c "
set ssl:verify-certificate no
set ftp:passive-mode on
set net:timeout 60
set net:max-retries 2
set xfer:clobber on
open -u '${FTP_USER}','${FTP_PASS}' ${FTP_HOST}
cd ${FTP_DIR}${subdir}
$mode $lf -o $rf
bye
" >/dev/null 2>&1
        local srv; srv=$(remote_size "$rf" "$subdir")
        if [ "$srv" = "$localsize" ]; then
            echo -e "${GREEN}  ✓ ${subdir}/${rf} (${localsize}B / ${tries}回目で一致)${NC}"; return 0
        fi
        mode="put -c"   # 2回目以降は続きから送る
    done
    echo -e "${RED}  ✗ ${subdir}/${rf} 照合できず (server=$srv local=$localsize)${NC}"
    return 1
}

[ $# -gt 0 ] || { echo "使い方: bash deploy-selected.sh <ファイル> [<ファイル> ...]"; exit 1; }

echo -e "${YELLOW}指定された ${#} 件を公開します${NC}"
FAILED=0
for f in "$@"; do
    d="$(dirname "$f")"
    if [ "$d" = "." ]; then
        vput "$f" || FAILED=$((FAILED+1))
    else
        vput "$f" "/$d" "$(basename "$f")" || FAILED=$((FAILED+1))
    fi
done

echo ""
if [ "$FAILED" -eq 0 ]; then
    echo -e "${GREEN}すべて転送し、サイズの一致を確認しました。${NC}"
else
    echo -e "${RED}${FAILED} 件が確認できませんでした。${NC}"
fi
exit "$FAILED"
