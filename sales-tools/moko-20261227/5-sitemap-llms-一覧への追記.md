# 新しいページを、サイトマップ・llms.txt・読みもの一覧に載せる

> **この作業は `5-一覧に追記する.py` が自動で行います。**
>
> ```bash
> python3 5-一覧に追記する.py --root ~/moko --check   # 何が変わるか見る
> python3 5-一覧に追記する.py --root ~/moko           # 実際に足す
> ```
>
> もう載っていれば何もしません。2回流しても二重になりません。
> 目印が見つからなければ、1文字も書き換えずに止まります。
> 控えは `.bak-list` に残ります。
>
> 以下は、そのスクリプトが何をしているかの説明です。
> 手で直したいときは、このとおりに進めてください。


`2-医療費控除のページを作る.py` で `blog/iryohi-koujo/index.html` を作ったあとの作業です。
3か所に足します。公開中のファイルの書き方に合わせてあります。

---

## ① sitemap.xml

`<urlset>` の中、ほかの `blog/` の項目のとなりに足してください。
書き方は、いま入っている読みものの項目と同じです。

```xml
  <url>
    <loc>https://moko-artmake.com/blog/iryohi-koujo/</loc>
    <lastmod>2026-12-27</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>
```

足したあと、URLの総数が **47 → 48** になります。
（`3-地域ページをまとめる.md` の案Aも実施した場合は **43** になります）

---

## ② llms.txt

**`## 読みもの（よくあるご質問に答えた記事）`** の節に、1行足します。
この節は五十音ではなくURLの順に並んでいるので、`artmake-10nengo` の前、
`[アートメイクの読みもの]` の次の行に入れるのが自然です。

```
- [アートメイクは医療費控除の対象になるのか](https://moko-artmake.com/blog/iryohi-koujo/): 眉とリップは「容ぼうを美化するための費用」にあたるため対象外と考えるのが自然です。乳輪・乳頭と傷跡カモフラージュは、手術のあとに対して行うものなので対象になる可能性があります。国税庁のタックスアンサーをもとに、戻る金額の計算、通院の交通費、申告に要るものまで整理しました。最終的な判断は税務署によります。
```

### あわせて直しておきたいところ

llms.txt の `## 料金` の節に、1行足すとAIが答えやすくなります。

```
- 医療費控除: 眉・リップは対象外と考えるのが自然。乳輪・乳頭と傷跡は対象になる可能性がある（最終判断は税務署）。詳しくは https://moko-artmake.com/blog/iryohi-koujo/
```

---

## ③ blog/index.html（読みものの一覧）

一覧のいちばん上に、カードを1枚足します。
**いま並んでいるカードのHTMLをそのままコピーして、中身だけ差し替えてください。**
クラス名はページによって違うことがあるため、ここでは文言だけ置いておきます。

| 項目 | 入れる文言 |
|---|---|
| 題名 | アートメイクは医療費控除の対象になるのか |
| ひとこと | 眉とリップは対象外。乳輪・乳頭と傷跡は対象になる可能性があります。国税庁の考え方から整理しました。 |
| 日付 | 2026年12月27日 |
| リンク先 | `./iryohi-koujo/` |

---

## ④ 公開したあと

1. **Search Console で URL 検査**
   `https://moko-artmake.com/blog/iryohi-koujo/` を検査 → 「インデックス登録をリクエスト」
   新しいサイトは放っておくと拾われるまで時間がかかります。ここは必ずやってください。

2. **sitemap.xml を再送信**
   Search Console → サイトマップ → `sitemap.xml` を送信し直す

3. **リッチリザルトテスト**
   `https://search.google.com/test/rich-results` に URL を入れて、
   「よくある質問」（FAQPage）が認識されるかを確認
   ※ このページには一問一答が7件入っています

---

## 点検のしかた（公開前）

MOKOのサイトのフォルダで、次を実行すると、抜けがないか分かります。

```bash
# 新しいページが sitemap に入っているか
grep -c "iryohi-koujo" sitemap.xml        # → 1

# llms.txt に入っているか
grep -c "iryohi-koujo" llms.txt           # → 2（読みもの＋料金の節）

# 読みもの一覧から辿れるか
grep -c "iryohi-koujo" blog/index.html    # → 1以上

# 構造化データが壊れていないか
python3 -c "
import re, json
h = open('blog/iryohi-koujo/index.html', encoding='utf-8').read()
for b in re.findall(r'<script type=\"application/ld\+json\">(.*?)</script>', h, re.S):
    json.loads(b)
print('構造化データ: 問題なし')
"
```
