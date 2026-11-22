#!/bin/bash
# ============================================================
#  TRUSTEP JAPAN - アクセスの集計（access-report.sh）
# ------------------------------------------------------------
#  何をするか:
#    サーバーに溜まっているアクセスの記録を取ってきて、
#    ページごとに「何人が来て、どこまで読んで、何人が申し込んだか」を出す。
#
#  使い方:
#    bash tools/access-report.sh            … 今月分
#    bash tools/access-report.sh 2026-11    … 月を指定
#
#  記録には個人を特定できる情報は入っていない（track.php の作り）。
# ============================================================
set -u
SCRIPT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
cd "$SCRIPT_DIR" || exit 1

CRED="$SCRIPT_DIR/.deploy-credentials"
if [ ! -f "$CRED" ]; then
    echo "ERROR: 接続情報が見つかりません: $CRED"
    exit 1
fi
set -a; . "$CRED"; set +a

MONTH="${1:-$(date +%Y-%m)}"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

echo "サーバーから ${MONTH} の記録を取得しています..."
lftp -c "
set ssl:verify-certificate no
set ftp:passive-mode on
set net:timeout 60
open -u '${FTP_USER}','${FTP_PASS}' ${FTP_HOST}
cd ${FTP_DIR}/access-log
get ${MONTH}.csv -o ${TMP}/log.csv
bye
" >/dev/null 2>&1

if [ ! -s "${TMP}/log.csv" ]; then
    echo "ERROR: ${MONTH}.csv を取得できませんでした（まだ記録が無いか、接続に失敗しました）"
    exit 1
fi

python3 -I - "${TMP}/log.csv" <<'PY'
import csv, sys, collections

rows = list(csv.DictReader(open(sys.argv[1], encoding='utf-8-sig')))
if not rows:
    print('記録がありません'); raise SystemExit

print(f"\n記録 {len(rows)}件（{rows[0]['日時'][:10]} 〜 {rows[-1]['日時'][:10]}）")

# ページごとの人数（訪問者符号で重複を除く）
def people(page, kinds):
    return len({r['訪問者符号'] for r in rows
                if r['ページ'] == page and r['種別'] in kinds})

pages = collections.Counter(r['ページ'] for r in rows if r['種別'] == '表示')

print("\n■ ページごとの読み進み（人数）")
print(f"{'ページ':<42}{'訪問':>6}{'25%':>6}{'50%':>6}{'75%':>6}{'最後':>6}{'ボタン':>7}{'申込':>6}{'申込率':>8}")
for page, _ in pages.most_common(15):
    v  = people(page, {'表示'})
    d  = [people(page, {f'{p}%まで読了'}) for p in (25, 50, 75)]
    d100 = people(page, {'最後まで読了'})
    cta = people(page, {'申込ボタン押下'})
    ld = people(page, {'問い合わせ'})
    rate = f"{ld / v * 100:.1f}%" if v else '-'
    print(f"{page[:40]:<42}{v:>6}{d[0]:>6}{d[1]:>6}{d[2]:>6}{d100:>6}{cta:>7}{ld:>6}{rate:>8}")

print("\n■ 端末別（サイト全体・人数）")
for dev in ('PC', 'スマホ', 'タブレット'):
    v = len({r['訪問者符号'] for r in rows if r['端末'] == dev and r['種別'] == '表示'})
    l = len({r['訪問者符号'] for r in rows if r['端末'] == dev and r['種別'] == '問い合わせ'})
    if v:
        print(f"  {dev:<6} 訪問 {v:>4}人 / 申込 {l:>3}件 ({l / v * 100:.1f}%)")

print("\n■ どこから来たか（表示の回数）")
for src, c in collections.Counter(r['参照元'] for r in rows if r['種別'] == '表示').most_common(8):
    print(f"  {c:>5}回  {src}")
print()
PY
