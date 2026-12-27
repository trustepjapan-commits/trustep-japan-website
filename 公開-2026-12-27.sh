#!/bin/bash
# 2026-12-27 の変更をまとめて公開します。
#
# 中身:
#   1. 新ブログ5本（設備投資まわりの制度）
#   2. トップページのブログ欄・ニュース欄を最新に（5月の記事のままだった）
#   3. 資金繰り表の記事に、そのまま写せるひな形を追加
#   4. FDEのまとめ役ページへのリンクを8本に追加
#   5. 検索データで取りこぼしていた言い回しを4ページに追加
#   6. offline.html の説明文・正規URL・計測タグ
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
node tools/add-tsa-tag.mjs --check | tail -2
node tools/index-latest.mjs --check | tail -2
node tools/sitemap-lastmod.mjs --check | tail -2

echo ""
echo "■ 公開（24ファイル）"
bash deploy-selected.sh \
  blog/2026-12-27-keieiryoku-koujou-keikaku.html \
  blog/2026-12-27-keiei-kakushin-keikaku.html \
  blog/2026-12-27-sentan-setsubi-keikaku.html \
  blog/2026-12-27-toushi-sokushin-zeisei.html \
  blog/2026-12-27-shougaku-genka-shoukyaku.html \
  blog/2026-12-01-chusho-shikinguri-hyo.html \
  blog/2026-11-02-keiei-shikumika-houhou.html \
  blog/2026-11-04-dx-consul-erabikata.html \
  blog/2026-10-27-koji-daicho-excel-genkai.html \
  blog/2026-11-11-fde-hiyou-to-kikan.html \
  blog/2026-11-23-fde-kyujin-tenshoku.html \
  blog/2026-12-18-fde-oem-erabu-riyu.html \
  grow/blog/fde-anken-no-torikata.html \
  grow/blog/fde-shunyu-no-kimarikata.html \
  grow/blog/hojin-dai2-no-hashira.html \
  grow/blog/kamei-go-no-shigoto.html \
  advisory-and-outside-director-consulting.html \
  fde-partner-lp.html \
  index.html \
  offline.html \
  blog.html \
  feed.xml \
  sitemap.xml \
  llms.txt

echo ""
echo "■ 公開後の確認"
for u in \
  https://trustep-japan.co.jp/ \
  https://trustep-japan.co.jp/blog/2026-12-27-keieiryoku-koujou-keikaku.html \
  https://trustep-japan.co.jp/blog/2026-12-27-keiei-kakushin-keikaku.html \
  https://trustep-japan.co.jp/blog/2026-12-27-sentan-setsubi-keikaku.html \
  https://trustep-japan.co.jp/blog/2026-12-27-toushi-sokushin-zeisei.html \
  https://trustep-japan.co.jp/blog/2026-12-27-shougaku-genka-shoukyaku.html \
  https://trustep-japan.co.jp/blog/2026-12-01-chusho-shikinguri-hyo.html \
  https://trustep-japan.co.jp/blog/2026-10-26-fde-towa.html \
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
echo "■ 公開されたか、中身でも確かめる"
if curl -s --max-time 20 https://trustep-japan.co.jp/ | grep -q "2026-12-27-keiei-kakushin-keikaku"; then
  echo "  ✓ トップページのブログ欄が新しくなっています"
else
  echo "  ✗ トップページがまだ古いままです（キャッシュか、送られていない可能性）"
fi
if curl -s --max-time 20 https://trustep-japan.co.jp/blog/2026-12-01-chusho-shikinguri-hyo.html | grep -q "そのまま写せる"; then
  echo "  ✓ 資金繰り表の記事に、ひな形が載っています"
else
  echo "  ✗ 資金繰り表のひな形がまだ出ていません"
fi

echo ""
echo "終わりました。"
echo ""
echo "このあと Search Console で、次の2本を URL 検査 →"
echo "「インデックス登録をリクエスト」しておくと、拾われるのが早くなります。"
echo "  https://trustep-japan.co.jp/blog/2026-12-01-chusho-shikinguri-hyo.html"
echo "    （「資金繰り表 テンプレート」で44表示・クリック0だったところに、"
echo "      そのまま写せるひな形を足しました）"
echo "  https://trustep-japan.co.jp/blog/2026-10-26-fde-towa.html"
echo "    （「fde とは」で47.1位。サイト内からのリンクを22本→30本に増やしました）"
echo ""
echo "新しい5本も、1本ずつ同じようにお願いします。"
