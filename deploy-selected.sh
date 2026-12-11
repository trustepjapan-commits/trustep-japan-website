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

# 公開先のドメイン。.deploy-credentials で SITE_HOST を決めていればそちらを使う。
SITE_HOST="${SITE_HOST:-trustep-japan.co.jp}"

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

# --- 検索の管理の画面の登録が外れないか見る（ここだけは止める） ---
# ★2026-12-05 追加
#   会社サイトの登録は、トップページの中の確認のタグと、確認用のファイルの2つで
#   支えられている。どちらかが消えると登録が外れ、検索の数字が取れなくなる。
#   数字はさかのぼって取れないので、消えたまま公開させない。
#   この点検は登録の1点だけを見る（検索対策の全体は見ない）。
#   全体を見ると、別の作業のページが原因でも止まってしまい、
#   やがて関門ごと外されるため。
if command -v node >/dev/null 2>&1 && [ -f "$SCRIPT_DIR/tools/check-search-console.mjs" ]; then
    if ! node "$SCRIPT_DIR/tools/check-search-console.mjs"; then
        echo ""
        echo -e "${RED}公開を中止しました。${NC}"
        exit 1
    fi
    echo ""
fi

# --- 名指しされたものが社内の書類でないか見る（ここだけは止める） ---
# ★2026-12-06 追加
#   この台本は「名指ししたファイルだけ」を送るので、deploy.sh の除外は効かない。
#   社内の点検結果（弱点の一覧と社内の管理画面の住所が載っている）を
#   うっかり名指しして公開しないよう、名前だけを見て止める。
for __f in "$@"; do
    case "$(basename "$__f")" in
        品質証明書.html|段階別到達表.html|セキュリティ診断報告書.html)
            echo ""
            echo -e "${RED}公開を中止しました。${NC}"
            echo "  $(basename "$__f") は社内の点検結果です。公開するページではありません。"
            echo "  （弱点の一覧と、社内の管理画面の住所が載っています）"
            echo ""
            exit 1
            ;;
    esac
done

# --- 読み直しの印がずれていないか先に見る ---
# ★2026-11-22 追加
#   動きを決めるファイル(JavaScript)と見た目を決めるファイル(CSS)は
#   1週間ブラウザに保存される（.htaccess）。
#   ページ側の読み込み先に付けた印が古いままだと、新しいファイルを送っても
#   一度サイトを見たことがある方には届かない。
#   このスクリプトは指定したファイルだけを送るので、印を付け直す処理は
#   行わない（関係ないページまで書き換わってしまうため）。
#   代わりに、ずれていたら知らせて、まとめて公開するほうへ案内する。
if command -v node >/dev/null 2>&1 && [ -f "$SCRIPT_DIR/tools/bust-asset-cache.mjs" ]; then
    if ! node "$SCRIPT_DIR/tools/bust-asset-cache.mjs" --check >/dev/null 2>&1; then
        echo -e "${YELLOW}────────────────────────────────────────${NC}"
        echo -e "${YELLOW}  注意: 読み直しの印がずれています。${NC}"
        echo -e "${YELLOW}  このまま送ると、一度サイトを見たことがある方には${NC}"
        echo -e "${YELLOW}  最大1週間、古い動き・古い見た目が残ります。${NC}"
        echo -e "${YELLOW}  直したいときは、まとめて公開してください:${NC}"
        echo -e "${YELLOW}      bash deploy.sh${NC}"
        echo -e "${YELLOW}  （ずれの中身を見る: node tools/bust-asset-cache.mjs --check）${NC}"
        echo -e "${YELLOW}────────────────────────────────────────${NC}"
        echo ""
    fi
fi

# --- 公開する前に、いま公開中のものとの違いを見せる ---
# ★2026-12-04 追加
#   このフォルダは複数の作業が同時に触る。手元のファイルには、
#   自分が直した分だけでなく、別の作業の途中のものが混ざっていることがある。
#   実際に同じ日のうちに、題名が2回書き戻され、説明文が1回長くされていた。
#   気づかずに公開すると、他の作業の途中のものを外に出してしまう。
#   そこで、送る前に「公開中と何行違うか」を出す。止めはしない（判断は人がする）。
#   読み直しの印（?v=...）の違いは、中身の違いではないので数えない。
#   この確認で失敗しても、公開は続ける（確認は補助であって、関門ではない）。
if command -v curl >/dev/null 2>&1 && command -v diff >/dev/null 2>&1; then
    echo -e "${YELLOW}公開する前に、いま公開中のものと比べます${NC}"
    for f in "$@"; do
        [ -f "$f" ] || continue
        n="$(curl -s --max-time 12 "https://${SITE_HOST}/${f}" 2>/dev/null \
             | diff - "$f" 2>/dev/null \
             | grep '^[<>]' | grep -vE '\?v=[a-f0-9]{6,}' | grep -c . || true)"
        if [ "${n:-0}" = "0" ]; then
            echo "    ${f} : 中身の違いなし（印だけ、または同じ）"
        else
            echo -e "    ${f} : ${YELLOW}${n} 行ちがいます${NC}"
            curl -s --max-time 12 "https://${SITE_HOST}/${f}" 2>/dev/null \
             | diff - "$f" 2>/dev/null \
             | grep '^[<>]' | grep -vE '\?v=[a-f0-9]{6,}' | head -3 \
             | cut -c1-100 | sed 's/^/        /'
        fi
    done
    echo ""
fi

echo -e "${YELLOW}指定された ${#} 件を公開します${NC}"
FAILED=0
SENT=()   # サイズの一致まで確認できたファイルだけを入れる（通知の対象）
for f in "$@"; do
    d="$(dirname "$f")"
    if [ "$d" = "." ]; then
        if vput "$f"; then SENT+=("$f"); else FAILED=$((FAILED+1)); fi
    else
        if vput "$f" "/$d" "$(basename "$f")"; then SENT+=("$f"); else FAILED=$((FAILED+1)); fi
    fi
done

# ============================================
# 検索エンジンへの更新通知（IndexNow）
#
# 送れたファイルのURLだけを通知する。indexnow-submit.sh は sitemap.xml の
# 全URLを送るが、変えていないページまで毎回「変わりました」と伝えることになり、
# 通知そのものが軽く扱われる。ここでは実際に送ったページだけを対象にする。
#
# 公開そのものは済んでいるので、通知が失敗しても終了コードには響かせない。
# 送りたくないときは SKIP_INDEXNOW=1 を付けて実行する。
# ============================================
notify_indexnow() {
    [ "${SKIP_INDEXNOW:-0}" = "1" ] && { echo "  更新通知: SKIP_INDEXNOW=1 のため送りません"; return 0; }
    [ "${#SENT[@]}" -gt 0 ] || return 0

    local key_file="$SCRIPT_DIR/.indexnow-key"
    [ -f "$key_file" ] || { echo -e "${YELLOW}  更新通知: 鍵ファイルがないため送りません${NC}"; return 0; }
    local key; key=$(tr -d '[:space:]' < "$key_file")
    [ -n "$key" ] || { echo -e "${YELLOW}  更新通知: 鍵が空のため送りません${NC}"; return 0; }

    # 鍵ファイルが本番で読めるかを先に確かめる。
    # ここが 200 でないと、送信は成功して見えても検索エンジン側で無視され続け、
    # 「通知しているのに反映されない」状態に気づけなくなる。
    local keycode
    keycode=$(curl -s -o /dev/null -w '%{http_code}' --max-time 15 "https://${SITE_HOST}/${key}.txt")
    if [ "$keycode" != "200" ]; then
        echo -e "${RED}  警告: 鍵ファイル https://${SITE_HOST}/${key}.txt の応答が ${keycode} です${NC}"
        echo -e "${RED}        このままでは通知は受理されても無視されます。鍵ファイルを本番に置いてください。${NC}"
        return 0
    fi

    # 送れたファイルのうち、ページ（.html）だけをURLに直す
    local urls=() u p
    for p in "${SENT[@]}"; do
        case "$p" in *.html) ;; *) continue ;; esac
        p="${p#./}"
        case "$p" in
            index.html)   u="https://${SITE_HOST}/" ;;
            */index.html) u="https://${SITE_HOST}/${p%index.html}" ;;
            *)            u="https://${SITE_HOST}/${p}" ;;
        esac
        urls+=("\"$u\"")
    done
    [ "${#urls[@]}" -gt 0 ] || { echo "  更新通知: ページの更新がないため送りません"; return 0; }

    local list; list=$(IFS=,; printf '%s' "${urls[*]}")
    local code
    code=$(curl -s -o /dev/null -w '%{http_code}' --max-time 30 \
        -X POST "https://api.indexnow.org/indexnow" \
        -H "Content-Type: application/json; charset=utf-8" \
        -d "{\"host\":\"${SITE_HOST}\",\"key\":\"${key}\",\"keyLocation\":\"https://${SITE_HOST}/${key}.txt\",\"urlList\":[${list}]}")
    case "$code" in
        200|202) echo -e "${GREEN}  ✓ 更新通知: ${#urls[@]} 件のURLを送りました (応答 $code)${NC}" ;;
        *)       echo -e "${YELLOW}  更新通知: 応答 $code でした（公開そのものは完了しています）${NC}" ;;
    esac
    # Google はこの仕組みに参加していないため、別途クロール待ちになる。
}

echo ""
if [ "$FAILED" -eq 0 ]; then
    echo -e "${GREEN}すべて転送し、サイズの一致を確認しました。${NC}"
else
    echo -e "${RED}${FAILED} 件が確認できませんでした。${NC}"
fi

notify_indexnow

# --- 公開したあと、本番に確認の札が残っているか見る ---
# ★2026-12-05 追加
#   公開の前の点検は手元のファイルを見ているだけ。
#   手元に残っていても公開先だけ消えていることがあるので、実物を取りに行く。
#   公開そのものは済んでいるので、ここでは知らせるだけで終了コードには響かせない。
if command -v node >/dev/null 2>&1 && [ -f "$SCRIPT_DIR/tools/check-search-console.mjs" ]; then
    echo ""
    node "$SCRIPT_DIR/tools/check-search-console.mjs" --live || {
        echo -e "${RED}  ↑ 検索の管理の画面の登録が外れかけています。上の指摘を直してください。${NC}"
    }
fi

exit "$FAILED"
