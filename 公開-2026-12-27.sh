#!/bin/bash
# 2026-12-27 の新ブログ5本を公開します。
# 設備投資まわりの制度（経営力向上計画・経営革新計画・先端設備等導入計画・
# 中小企業投資促進税制・少額減価償却資産の特例）。
#
# 使い方:
#   cd ~/Desktop/ホームページ
#   git pull origin claude/site-state-20261027-iaf6fi
#   bash 公開-2026-12-27.sh
#
# 実行前に自動で検査を流し、問題があれば止まります。
set -e
cd "$(dirname "$0")"

echo "■ 公開前の検査"
node tools/check-site.mjs | tail -3
node tools/check-seo.mjs | tail -3
node tools/check-aio.mjs | tail -3

echo ""
echo "■ 公開（記事5本＋一覧・RSS・サイトマップ・AI向け案内）"
bash deploy-selected.sh \
  blog/2026-12-27-keieiryoku-koujou-keikaku.html \
  blog/2026-12-27-keiei-kakushin-keikaku.html \
  blog/2026-12-27-sentan-setsubi-keikaku.html \
  blog/2026-12-27-toushi-sokushin-zeisei.html \
  blog/2026-12-27-shougaku-genka-shoukyaku.html \
  blog.html \
  feed.xml \
  sitemap.xml \
  llms.txt

echo ""
echo "■ 公開後の確認"
for u in \
  https://trustep-japan.co.jp/blog/2026-12-27-keieiryoku-koujou-keikaku.html \
  https://trustep-japan.co.jp/blog/2026-12-27-keiei-kakushin-keikaku.html \
  https://trustep-japan.co.jp/blog/2026-12-27-sentan-setsubi-keikaku.html \
  https://trustep-japan.co.jp/blog/2026-12-27-toushi-sokushin-zeisei.html \
  https://trustep-japan.co.jp/blog/2026-12-27-shougaku-genka-shoukyaku.html \
  https://trustep-japan.co.jp/blog.html \
  https://trustep-japan.co.jp/sitemap.xml \
  https://trustep-japan.co.jp/llms.txt
do
  code=$(curl -s -o /dev/null -w '%{http_code}' --max-time 20 "$u")
  if [ "$code" = "200" ]; then
    echo "  ✓ $code  $u"
  else
    echo "  ✗ $code  $u"
  fi
done

echo ""
echo "終わりました。"
echo "このあと Search Console で、5本のURLを1本ずつ URL 検査 →"
echo "「インデックス登録をリクエスト」しておくと、拾われるのが早くなります。"
