/**
 * ============================================================================
 *  TRUSTEP JAPAN - 公開の台本を直す（1回だけ使う道具）
 *  (tools/fix-deploy-order.mjs)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 * ----------------------------------------------------------------------------
 *  ★直すこと（2026-12-02）
 *    ① 送る順番を入れ替える
 *       いまは「ページが先、見た目や動きのファイルが後」。
 *       この順番だと、ページが新しい印で古いファイルを呼びにいき、
 *       その組み合わせがサーバーに記憶されてしまう。あとから
 *       新しいファイルを送っても、同じ印では古い中身が返り続ける。
 *       実際、相談ボタンが押せない不具合がこれで本番に残っていた。
 *       → 見た目や動きのファイルを先に送る。
 *
 *    ② ルートのページを自動で拾う
 *       いまはファイル名を一つずつ並べる作りで、名前の無いページは
 *       何度公開しても送られない。2026-12-02 の点検で、7ページが
 *       この理由で届いていなかった。
 *       → フォルダにあるものを拾い、送らないものだけを名前の形で除く。
 *
 *    ③ 下見ができるようにする
 *       bash deploy.sh --dry で、送るものの一覧だけを出す。
 *
 *  ★使い方
 *      node tools/fix-deploy-order.mjs
 * ==========================================================================*/

import { readFileSync, writeFileSync } from 'node:fs';

const F = 'deploy.sh';
let s = readFileSync(F, 'utf8');
const before = s;
const L = (x = '') => console.log(x);

/* ---- ① 下見の仕掛けを足す -------------------------------------------- */
if (!s.includes('DEPLOY_DRY')) {
  s = s.replace(
    /^FAILED=0$/m,
    `FAILED=0

# --- 下見モード（2026-12-02 追加）---
#   bash deploy.sh --dry で、送るものの一覧だけを出して終わる。
#   台本を直したときに、送る範囲が変わっていないかを確かめるため。
DEPLOY_DRY=0
for a in "$@"; do [ "$a" = "--dry" ] && DEPLOY_DRY=1; done
if [ "$DEPLOY_DRY" = "1" ]; then
    echo -e "\${YELLOW}  ■ 下見です。何も送りません。\${NC}"
fi`
  );
  L('  ○ 下見の仕掛けを足しました');
}

/* vput の先頭で下見なら一覧を出して戻る */
if (!s.includes('# 下見なら送らない')) {
  s = s.replace(
    /(vput\(\) \{\n)(\s*local lf="\$1")/,
    `$1    # 下見なら送らない（一覧だけ出す）
    if [ "\${DEPLOY_DRY:-0}" = "1" ]; then
        echo "    送る: $1\${2:+  →\$2}"
        return 0
    fi
$2`
  );
  L('  ○ 下見のとき送らないようにしました');
}

/* ---- ② assets のかたまりを前へ移す ------------------------------------ */
const aStart = s.indexOf('# --- Step 3b: assets/ は mirror');
const aEndMark = '# --- Step 4: IndexNow 即時通知 ---';
const aEnd = s.indexOf(aEndMark);
const s1Mark = '# --- Step 1: コアHTML + ルートファイル ---';
const s1 = s.indexOf(s1Mark);

if (aStart > 0 && aEnd > aStart && s1 > 0 && s1 < aStart) {
  const block = s.slice(aStart, aEnd);
  s = s.slice(0, aStart) + s.slice(aEnd);          /* いまの場所から外す */
  const at = s.indexOf(s1Mark);
  const note =
`# ============================================================================
#  ★送る順番について（2026-12-02 に入れ替えた）
#    見た目（CSS）と動き（JavaScript）を、ページより先に送ります。
#    逆にすると、新しいページが新しい印で古いファイルを呼びにいき、
#    その組み合わせがサーバーに記憶されて、あとから新しいファイルを
#    送っても同じ印では古い中身が返り続けます。
#    2026-12-02、スマホで相談ボタンが押せない不具合がこれで本番に残り、
#    手元では直っているのに本番だけ直らない状態になっていました。
# ============================================================================
`;
  s = s.slice(0, at) + note + block + '\n' + s.slice(at);
  L('  ○ 見た目と動きのファイルを、ページより先に送るようにしました');
} else {
  L('  － 送る順番は、すでに入れ替わっているか、形が変わっています');
}

/* ---- ③ ルートのページを自動で拾う ------------------------------------- */
const oldList = /for f in index\.html about\.html[\s\S]*?done\n/;
if (oldList.test(s)) {
  const replacement =
`# ★ルートのページは、フォルダにあるものを自動で拾います（2026-12-02 変更）
#   以前はファイル名を一つずつ並べていたため、名前を書き足し忘れた
#   ページが何度公開しても送られませんでした。2026-12-02 の点検で
#   7ページがこの理由で届いていないことが分かっています
#   （ai-komon / fde-engineer-lp / construction-ai-training-lp /
#     review / suguruma-flyer-a4 / suguruma-glass-restoration-lp /
#     trust-forge-mitsumori）。
#   いまはフォルダを見て拾い、送らないものだけを下の形で除きます。
#   新しいページを作ったときは、何も書き足さなくても送られます。
#   逆に、社内の書類を増やすときは、必ず下の除外に足してください。
for f in *.html; do
    [ -e "$f" ] || continue
    case "$f" in
        _*)                  continue ;;  # 参照用の控え（_reference-… など）
        TRUSTEP_GROW_*)      continue ;;  # 社内の台帳・名刺
        trustep-backup-*)    continue ;;  # 控え
        品質証明書.html|段階別到達表.html|セキュリティ診断報告書.html) continue ;;
    esac
    vput "$f" || FAILED=$((FAILED+1))
done

# ページ以外の、決まったファイル（名前が決まっているので並べたまま）
for f in .htaccess .user.ini sitemap.xml robots.txt feed.xml \\
         send-mail.php lead-mail.php track.php access-report.php \\
         fde-chat.php fde-academy-chat.php site.webmanifest; do
    [ -e "$f" ] || continue
    vput "$f" || FAILED=$((FAILED+1))
done
`;
  s = s.replace(oldList, replacement);
  L('  ○ ルートのページを自動で拾うようにしました');
}

/* ---- ④ Step 2 の列挙は不要になったので外す ---------------------------- */
const step2 = /# --- Step 2: サービス\/LPページ ---[\s\S]*?done\n/;
if (step2.test(s)) {
  s = s.replace(step2,
`# --- Step 2: サービス/LPページ ---
#   ★2026-12-02 に、この並びは外しました。
#     上の「ルートのページを自動で拾う」に含まれるため、
#     ここに並べておくと同じファイルを2回送ることになります。
`);
  L('  ○ 重複していたページの並びを外しました');
}

if (s === before) { L('\n  変わりませんでした（すでに直っているようです）'); process.exit(0); }
writeFileSync(F, s, 'utf8');
L(`\n  ${F} を書き換えました（控え: deploy.sh.bak-20261202）`);
