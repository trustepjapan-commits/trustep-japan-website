#!/usr/bin/env bash
# ============================================================
# 公開先が書き換えられていないかを調べる
#
# なぜこれが要るか
#   2026-12-13 の停止は「メンテナンス」ではなく不正アクセスだった。
#   GMO は「お客様のサーバー上に保管されていた情報へのアクセス」は
#   調査中・未判明だと言っている。つまり公開先のファイルが
#   書き換えられた・何か足されたという可能性が消えていない。
#
#   そこで、復旧したら真っ先にこれを走らせて、
#   「手元にあるもの」と「公開先にあるもの」を突き合わせる。
#
# 使い方
#   bash tools/check-tamper.sh
#
# 何をするか（読むだけ。公開先は一切変えない）
#   1. 公開先の全ファイルの一覧と大きさを取り寄せる
#   2. 手元に無いファイルを「身に覚えのないもの」として出す
#   3. PHP・.htaccess・JS を手元と1行ずつ突き合わせる
#   4. 結果を tools/_tamper/ に残す
# ============================================================
set -uo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT" || exit 1

CRED="$ROOT/.deploy-credentials"
if [ ! -f "$CRED" ]; then
  echo "接続情報が見つかりません: .deploy-credentials"
  exit 1
fi
# shellcheck disable=SC1090
. "$CRED"

OUT="$ROOT/tools/_tamper"
mkdir -p "$OUT"
STAMP="$(date '+%Y%m%d-%H%M')"
LIST="$OUT/remote-list-$STAMP.txt"
REPORT="$OUT/report-$STAMP.txt"

echo "■ 公開先が書き換えられていないかを調べます（$(date '+%Y-%m-%d %H:%M')）"
echo

# --- 0. まず開くかどうか ---------------------------------------------------
code="$(curl -s -o /dev/null -w '%{http_code}' --max-time 15 "http://trustep-japan.co.jp/" 2>/dev/null)"
if [ "$code" = "000" ]; then
  echo "まだサーバーが止まっています（応答 000）。復旧してから走らせてください。"
  exit 2
fi
# ★2026-12-18 修正：全角の「）」が直後に来ると、bash が変数名の一部と
#   取り違えて「未割り当ての変数です」で止まっていた（set -u のため）。
#   日本語の直前に置く変数は、必ず ${ } で囲うこと。
echo "サイトは開きます（応答 ${code}）。調べを始めます。"
echo

# --- 1. 公開先の一覧を取り寄せる -------------------------------------------
echo "[1/4] 公開先のファイル一覧を取り寄せています…"
lftp -c "
set ftp:ssl-allow true
set ssl:verify-certificate no
set net:timeout 20
set net:max-retries 2
open -u '$FTP_USER','$FTP_PASS' '$FTP_HOST'
cd '$FTP_DIR'
find -l .
bye
" > "$LIST" 2>"$OUT/err-$STAMP.txt"

if [ ! -s "$LIST" ]; then
  echo "一覧を取り寄せられませんでした。エラーの中身: $OUT/err-$STAMP.txt"
  exit 3
fi
remote_n="$(grep -c . "$LIST")"
echo "    公開先の項目数: $remote_n"
echo

{
  echo "公開先の書き換え点検  $(date '+%Y-%m-%d %H:%M')"
  echo "=================================================="
  echo
} > "$REPORT"

# --- 2. 手元に無いファイルを洗い出す ---------------------------------------
echo "[2/4] 手元に無いファイルを探しています…"
unknown=0
{
  echo "【A】公開先にあって手元に無いもの"
  echo "---------------------------------"
} >> "$REPORT"
while IFS= read -r line; do
  # lftp の find -l は ls 形式。最後の項目がパス。
  path="$(printf '%s' "$line" | awk '{print $NF}')"
  case "$path" in
    ''|'.'|'./') continue ;;
  esac
  rel="${path#./}"
  # 公開時に機械が作るもの・記録のたぐいは除く
  case "$rel" in
    access-log/*|*/access-log/*|.well-known/*|*.log|error_log|*/error_log) continue ;;
  esac
  [ -d "$ROOT/$rel" ] && continue
  if [ ! -e "$ROOT/$rel" ]; then
    echo "  $rel" >> "$REPORT"
    unknown=$((unknown + 1))
  fi
done < "$LIST"
if [ "$unknown" -eq 0 ]; then
  echo "  （ありません）" >> "$REPORT"
fi
echo "    身に覚えのないもの: $unknown 件"
echo >> "$REPORT"

# --- 3. 仕掛けの入りやすいファイルを1行ずつ突き合わせる --------------------
echo "[3/4] 仕掛けの入りやすいファイルを突き合わせています…"
WATCH=".htaccess send-mail.php track.php assets/js/lead-form.js robots.txt"
diffn=0
{
  echo "【B】中身が手元と違うもの（仕掛けの入りやすいファイル）"
  echo "---------------------------------"
} >> "$REPORT"
for f in $WATCH; do
  [ -f "$ROOT/$f" ] || continue
  tmp="$OUT/.remote-$(printf '%s' "$f" | tr '/' '_')"
  lftp -c "
set ftp:ssl-allow true
set ssl:verify-certificate no
set net:timeout 20
open -u '$FTP_USER','$FTP_PASS' '$FTP_HOST'
cd '$FTP_DIR'
get -o '$tmp' '$f'
bye
" >/dev/null 2>&1
  if [ ! -f "$tmp" ]; then
    echo "  $f : 取り寄せられませんでした" >> "$REPORT"
    continue
  fi
  n="$(diff "$ROOT/$f" "$tmp" 2>/dev/null | grep -c '^[<>]')"
  if [ "${n:-0}" -gt 0 ]; then
    echo "  $f : $n 行ちがいます" >> "$REPORT"
    echo "      ---- 公開先にだけある行（先頭20行） ----" >> "$REPORT"
    diff "$ROOT/$f" "$tmp" 2>/dev/null | grep '^>' | head -20 | sed 's/^/      /' >> "$REPORT"
    diffn=$((diffn + 1))
  else
    echo "  $f : 同じです" >> "$REPORT"
  fi
  rm -f "$tmp"
done
echo "    中身が違うファイル: $diffn 件"
echo >> "$REPORT"

# --- 4. 公開先のPHPをすべて数える ------------------------------------------
echo "[4/4] 公開先のPHPを数えています…"
php_remote="$(awk '{print $NF}' "$LIST" | grep -c '\.php$')"
php_local="$(find "$ROOT" -maxdepth 2 -name '*.php' -not -path '*/.git/*' 2>/dev/null | grep -c .)"
{
  echo "【C】PHPファイルの数"
  echo "---------------------------------"
  echo "  公開先: $php_remote 本 ／ 手元: $php_local 本"
  echo "  （公開先のほうが多いときは、A の一覧に挙がっているはずです）"
  echo
  echo "=================================================="
  echo "身に覚えのないもの $unknown 件 ／ 中身が違うファイル $diffn 件"
} >> "$REPORT"

echo
echo "────────────────────────────────"
cat "$REPORT"
echo "────────────────────────────────"
echo "記録: $REPORT"

if [ "$unknown" -gt 0 ] || [ "$diffn" -gt 0 ]; then
  echo
  echo "★ 身に覚えのないものか、中身の違いが見つかりました。中身を見てください。"
  exit 1
fi
echo
echo "書き換えは見つかりませんでした。"
