#!/bin/bash
# 本番が復旧したら、これを実行すると公開待ちの61件が出ます。
# 実行前に自動で検査を流し、問題があれば止まります。
set -e
cd "$(dirname "$0")"

echo "■ 公開前の検査"
node tools/check-site.mjs | tail -3
node tools/bust-asset-cache.mjs
node tools/bust-asset-cache.mjs --check | tail -2

echo "■ 公開（61件）"
bash deploy-selected.sh \
  advisory-and-outside-director-consulting.html \
  ai-talent-development-consulting.html \
  blog.html \
  blog/2026-05-14-zero-to-one-framework.html \
  blog/2026-05-23-shagai-torishimariyaku-katsuyou.html \
  blog/2026-05-30-ai-jinzai-ikusei-roadmap.html \
  blog/2026-07-09-jigyo-keizoku-ryoku-bcp.html \
  blog/2026-08-21-chatgpt-claude-tsukaiwake.html \
  blog/2026-08-25-kessansho-yomikata-nyumon.html \
  blog/2026-09-01-shikinguri-hyo-tsukurikata.html \
  blog/2026-09-06-neage-kakaku-tenka.html \
  blog/2026-09-08-jigyo-shokei-junbi.html \
  blog/2026-09-18-hojokin-koufu-kettei-jisseki-houkoku.html \
  blog/2026-09-26-saitei-chingin-hikiage-taiou.html \
  blog/2026-10-13-jinji-hyoka-seido-tsukurikata.html \
  blog/2026-10-26-system-kaihatsu-hiyou-souba.html \
  blog/2026-10-27-koji-daicho-excel-genkai.html \
  blog/2026-11-01-butsuryugyou-hojokin-ai-system-dounyu.html \
  blog/2026-11-02-keiei-shikumika-houhou.html \
  blog/2026-11-04-eigyo-shikumika.html \
  blog/2026-11-04-komon-shagai-torishimariyaku-hoshu-souba.html \
  blog/2026-11-20-system-kaihatsu-oem-toha.html \
  blog/2026-11-22-ibaraki-system-kaihatsu-kaisha.html \
  blog/2026-11-22-it-dounyu-hojokin-2026.html \
  blog/2026-11-22-system-kaihatsu-gekkagaku-erabikata.html \
  blog/2026-11-26-chusho-shagai-torishimariyaku.html \
  blog/2026-11-26-komon-dore-wo-oku.html \
  blog/2026-11-26-shagai-komon-toha.html \
  blog/2026-11-28-shigoto-wo-shikumi-ni.html \
  blog/2026-11-28-shikumizukuri-tejun.html \
  blog/2026-12-01-chusho-shikinguri-hyo.html \
  blog/2026-12-11-kaisha-joho-ai-watashite-heiki.html \
  blog/2026-12-11-keiyakusho-kigen-han-chigai.html \
  blog/2026-12-11-onaji-suji-nankai-utsu.html \
  blog/2026-12-11-ringi-tomaru-shounin-denshika.html \
  blog/2026-12-11-rpa-ai-chigai.html \
  claude-training-lp.html \
  construction-ai-training-lp.html \
  contact.html \
  corporate-custom-ai-training.html \
  fde-compare.html \
  fde-lp.html \
  feed.xml \
  grow/blog/index.html \
  industries/index.html \
  llms.txt \
  mitasu-consul.html \
  news.html \
  privacy-policy.html \
  recruit.html \
  robots.txt \
  service-subsidy-support-consulting.html \
  services.html \
  suguruma-flyer-a4.html \
  terms.html \
  top-seller-advance-lp.html \
  trust-forge-lp.html \
  セキュリティ診断報告書.html \
  品質証明書.html \
  品質証明書.pdf \
  段階別到達表.html
