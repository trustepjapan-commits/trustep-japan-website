#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
MOKO ARTMAKE に「アートメイクは医療費控除の対象になるのか」のページを足します。

なぜこのページか:
  公開中の47ページで「医療費控除」に触れているのは 1 ページだけ、
  「高額療養費」は 0 ページでした。4万円台の自由診療では必ず調べられる言葉です。
  そしていま検索結果に出てくるのは、クリニックの曖昧な、あるいは食い違う記述ばかりです。
  眉・リップと、乳輪・傷跡とで答えが変わるため、MOKO はここをはっきり書ける立場にあります。

  本文の数字と考え方は、すべて国税庁のタックスアンサーと
  日本乳房オンコプラスティックサージャリー学会の記載から取っています。

仕組み:
  いまある読みもののページ（既定では blog/nannen-motsu/index.html）をひな形として読み、
  題名・説明文・構造化データ・パンくず・本文だけを差し替えて、
  blog/iryohi-koujo/index.html として書き出します。
  見た目を決めている部分（CSS）・ヘッダー・フッター・計測タグは、ひな形のものをそのまま使います。
  だから、サイトの見た目と完全に揃います。

使い方:
  cd <MOKOのサイトのフォルダ>
  python3 2-医療費控除のページを作る.py --check   # 作らずに、差し替えが成り立つかだけ見る
  python3 2-医療費控除のページを作る.py           # blog/iryohi-koujo/index.html を書き出す

作ったあとにやること（このスクリプトはやりません）:
  1. sitemap.xml に 1 行足す          → 5-sitemap-llms-追記.md
  2. llms.txt のページ一覧に 1 行足す → 5-sitemap-llms-追記.md
  3. blog/index.html の一覧にカードを足す
  4. 公開して、Search Console で URL 検査 → インデックス登録をリクエスト
"""

import argparse
import json
import os
import re
import sys

SITE = "https://moko-artmake.com"
SLUG = "iryohi-koujo"
OUT = os.path.join("blog", SLUG, "index.html")
TEMPLATE = os.path.join("blog", "nannen-motsu", "index.html")

TITLE = "アートメイクは医療費控除の対象になるのか"
DESC = (
    "眉・リップと、乳輪・乳頭や傷跡とでは、医療費控除の扱いが変わります。"
    "国税庁が示している「容ぼうを美化するための費用は対象にならない」という線引きをもとに、"
    "助産師の立場から整理しました。戻る金額の計算、通院の交通費、申告に要るものまで。"
    "最終的な判断は税務署によります。茨城県取手市藤代・産婦人科クリニック内。"
)
OG_TITLE = "アートメイクは医療費控除の対象になるのか｜MOKO ARTMAKE"
OG_DESC = (
    "眉・リップは対象外と考えるのが自然です。乳輪・乳頭と傷跡は対象になる可能性があります。"
    "国税庁の考え方をもとに、助産師が整理しました。"
)
PUBLISHED = "2026-12-27"
PUBLISHED_JA = "2026年12月27日"
URL = "%s/blog/%s/" % (SITE, SLUG)

# ---------------------------------------------------------------------------
# 一問一答（本文と構造化データの両方に使います）
# ---------------------------------------------------------------------------
FAQ = [
    ("乳輪・乳頭のアートメイクは、医療費控除の対象になりますか。",
     "対象になる可能性はありますが、確実ではありません。乳房再建そのものには健康保険が使えますが、"
     "乳輪・乳頭の色を戻すアートメイクは保険の対象外です。ただし、保険が使えないことと、"
     "医療費控除の対象にならないことは別の話です。乳がんの手術のあとの再建の一部として受けるものなので、"
     "「容ぼうを美化するため」とは言い切れません。最終的な判断は、お住まいの地域の税務署が行います。"),
    ("眉のアートメイクは対象になりますか。",
     "見た目を整えるために入れるものなので、国税庁がいう「容ぼうを美化するための費用」にあたると考えるのが"
     "自然です。対象にならないと見ておくほうが安全です。ただし、抗がん剤治療で眉がなくなった方が入れる場合は、"
     "同じ眉でも事情が違います。ここは税務署にご相談ください。"),
    ("健康保険が使えないのだから、医療費控除も使えないのではありませんか。",
     "別の話です。医療費控除は、保険が使えるかどうかではなく、治療のために支払ったものかどうかで決まります。"
     "保険のきかない自由診療でも、治療のためのものであれば対象になりえます。"),
    ("通院にかかった費用は入りますか。",
     "電車やバスの運賃は対象になります。一方、自家用車で通院したときのガソリン代と駐車場代は、"
     "医療費控除の対象になりません（国税庁 No.1122・No.1128）。お車でお越しの方が多いので、"
     "ここはお間違えのないようお願いします。"),
    ("いくら戻ってきますか。",
     "戻る金額ではなく、所得から引ける金額が決まる仕組みです。その年に払った医療費の合計から、"
     "保険金などで補てんされた額を引き、さらに10万円（その年の総所得金額等が200万円未満の方は、"
     "その5%）を引いた額が控除額です（最高200万円）。実際に戻るのは、その控除額に税率をかけた分です。"),
    ("去年の分を、いまから申告できますか。",
     "できます。還付申告書は、確定申告の期間とは関係なく、その年の翌年1月1日から5年間提出できます"
     "（国税庁 No.2030）。"),
    ("領収書は必要ですか。",
     "申告書に添付するのは「医療費控除の明細書」です。領収書そのものの添付は不要になりましたが、"
     "明細書の内容を確かめるため、申告期限等から5年を経過する日までの間、提示または提出を求められることが"
     "あります。捨てずに保管してください（国税庁 No.1120）。"),
]

# ---------------------------------------------------------------------------
# 本文
# ---------------------------------------------------------------------------
BODY = """<div class="kicker">Column</div>
  <h1>アートメイクは<br><em>医療費控除</em>の対象になるのか</h1>
  <div class="post-meta">
    <span>@@DATE_JA@@</span>
    <span class="author">山口 智子（助産師・看護師／アートメイク担当）</span>
    <span>読了 約8分</span>
  </div>

  <p class="lead">
    自由診療で4万円台のものですから、「確定申告で戻せないのでしょうか」とおたずねいただくことがあります。
    お調べになると、「原則として対象になります」と書いてある施設もあれば、何も触れていない施設もあり、
    答えが食い違っています。なぜ食い違うのかというと、<strong>部位によって答えが変わるから</strong>です。
  </p>

  <div class="note">
    <p><strong>先に、結論だけお伝えします。</strong></p>
    <p>
      <strong>眉とリップは、対象にならないと見ておくほうが安全です。</strong>
      見た目を整えるために入れるものだからです。
    </p>
    <p>
      <strong>乳輪・乳頭と、傷跡カモフラージュは、対象になる可能性があります。</strong>
      手術のあとに対して行うものだからです。
    </p>
    <p>
      ただし、<strong>最後に決めるのは税務署です。</strong>
      このページは国税庁が公開している考え方を並べたもので、控除を受けられることをお約束するものではありません。
    </p>
  </div>

  <h2>まず、国税庁は何と言っているのか</h2>
  <p>
    医療費控除の対象になるのは、<strong>「医師または歯科医師による診療または治療の対価」</strong>で、
    <strong>「その病状などに応じて一般的に支出される水準を著しく超えない部分の金額」</strong>までとされています
    （<a href="https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1122.htm" target="_blank" rel="noopener">国税庁 No.1122 医療費控除の対象となる医療費</a>）。
  </p>
  <p>
    同じ案内の5番には、<strong>「保健師、看護師、准看護師または特に依頼した人による療養上の世話の対価」</strong>も
    挙げられています。看護師が行うものだから対象外、ということではありません。
  </p>
  <p>
    では何が外れるのか。国税庁は、歯列矯正についての説明の中で、はっきりこう書いています。
  </p>
  <div class="note">
    <p>
      「発育段階にある子供の成長を阻害しないようにするために行う不正咬合の歯列矯正のように、
      歯列矯正を受ける人の年齢や矯正の目的などからみて歯列矯正が必要と認められる場合の費用は、
      医療費控除の対象になります。しかし、<strong>同じ歯列矯正でも、容ぼうを美化するための費用は、
      医療費控除の対象になりません。</strong>」
    </p>
    <p class="info">
      出典：<a href="https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1128.htm" target="_blank" rel="noopener">国税庁 No.1128 医療費控除の対象となる歯の治療費の具体例</a>
    </p>
  </div>
  <p>
    これは歯の治療についての説明ですが、<strong>同じ施術でも、目的によって扱いが分かれる</strong>という
    考え方そのものを示しています。アートメイクも、ここで分かれます。
  </p>

  <h2>眉とリップは、どう考えるのが自然か</h2>
  <p>
    眉やリップのアートメイクは、<strong>見た目を整えるために入れるもの</strong>です。
    病気を治すために入れるものではありません。
    ですから「容ぼうを美化するための費用」にあたると考えるのが自然で、
    <strong>対象にならないと見ておくほうが安全です。</strong>
  </p>
  <p>
    「原則として対象になります」と書いている施設もありますが、
    当院としては、そこまで言い切れるだけの根拠を、国税庁の公開資料の中に見つけられていません。
    期待していただいたのに通らなかった、ということは避けたいので、
    対象外という前提でお考えいただくようお伝えしています。
  </p>
  <div class="note">
    <p>
      <strong>ひとつだけ、事情が違う場合があります。</strong>
      抗がん剤治療で眉やまつ毛が抜けた方が入れる場合です。
      同じ眉でも、「美しくするため」ではなく「治療によって失われたものを補うため」になります。
      ここは一律に申し上げられません。税務署にご相談ください。
      （→ <a href="../mayu-nakunatta-toki/">抗がん剤で眉がなくなったとき、選べる4つの方法</a>）
    </p>
  </div>

  <h2>乳輪・乳頭はどうか</h2>
  <p>
    乳房再建そのものには健康保険が使えます。しかし、
    <strong>手術の前のような乳輪・乳頭の色を取り戻すことには、健康保険は使えません</strong>
    （<a href="https://jopbs.or.jp/general/saiken/areola_nipple.html" target="_blank" rel="noopener">日本乳房オンコプラスティックサージャリー学会「乳頭乳輪再建について」</a>）。
    自由診療になります。
  </p>
  <p>
    ここで取り違えやすいのですが、<strong>保険が使えないことと、医療費控除の対象にならないことは、別の話です。</strong>
    医療費控除は、保険が使えるかどうかではなく、<strong>治療のために支払ったものかどうか</strong>で決まります。
    保険のきかない自由診療でも、治療のためのものなら対象になりえます。
  </p>
  <p>
    乳輪・乳頭のアートメイクは、乳がんの手術を受けた方が、<strong>再建の最後の一段階として</strong>受けるものです。
    形の再建までは手術で行い、色だけが残っている。その色を戻すために受けるものを、
    「容ぼうを美化するための費用」と言い切るのは難しいと、当院は考えています。
  </p>
  <p>
    ですから<strong>対象になる可能性があります。</strong>ただし、確実ではありません。
    申告の前に、お住まいの地域の税務署にお尋ねください。
    そのときは、乳房再建の一部として受けたものであることを、あわせてお伝えいただくとよいと思います。
    （→ <a href="../nyurin-artmake-saiken/">乳房再建のあと、乳輪はどうなるのか</a>）
  </p>

  <h2>傷跡カモフラージュはどうか</h2>
  <p>
    考え方は乳輪と同じです。<strong>手術の跡や、やけどの跡に対して行うもの</strong>だからです。
    帝王切開の傷あとも、乳房の手術の跡も、もとは治療の結果として残ったものです。
  </p>
  <p>
    こちらも、対象になる可能性はありますが、確実ではありません。
    傷あとの状態や、どういう経緯で受けるものかによって見方が変わりますので、
    やはり税務署にお尋ねいただくことになります。
    （→ <a href="../../kizuato/">傷跡カモフラージュについて</a>）
  </p>

  <h2>対象になった場合、いくら戻るのか</h2>
  <p>
    ここはよく誤解されるところです。<strong>医療費控除は、払った分が戻ってくる制度ではありません。</strong>
    所得から引ける金額が決まる、という仕組みです。
  </p>
  <p>計算のしかたは、こうです。</p>
  <div class="note">
    <p>
      <strong>控除額 ＝（その年に実際に払った医療費の合計 − 保険金などで補てんされる金額）− 10万円</strong>
    </p>
    <p>
      ※ その年の総所得金額等が200万円未満の方は、10万円ではなく<strong>その5%</strong>を引きます。<br>
      ※ 控除額は<strong>最高200万円</strong>までです。
    </p>
    <p class="info">
      出典：<a href="https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1120.htm" target="_blank" rel="noopener">国税庁 No.1120 医療費を支払ったとき（医療費控除）</a>
    </p>
  </div>
  <p>
    そして<strong>実際に戻るのは、この控除額に税率をかけた分</strong>です。
    たとえば控除額が5万円で、税率が10%の方なら、5,000円ほどということになります。
    思っていたより小さい、と感じられるかもしれません。先に知っておいていただいたほうがよいと思います。
  </p>
  <p>
    なお、<strong>高額療養費や生命保険の給付金を受け取っている場合は、その分を差し引きます。</strong>
    差し引くのは、その給付の目的になった医療費の額までです。引ききれない分が出ても、
    ほかの医療費からは差し引きません（国税庁 No.1120）。
  </p>

  <h2>通院の交通費は入るのか</h2>
  <p>
    <strong>電車やバスの運賃は対象になります。</strong>
    お子さんの通院に付き添いが必要なときは、付き添った方の交通費も含まれます。
  </p>
  <p>
    一方で、<strong>自家用車で通院したときのガソリン代と駐車場代は、対象になりません。</strong>
    タクシー代も、公共交通機関が使えない場合を除いて対象外です
    （国税庁 No.1122・No.1128）。
  </p>
  <p>
    当院は藤代駅から徒歩9分ですが、お車でお越しになる方が多い場所です。
    ここはお間違えのないよう、はっきり書いておきます。
  </p>

  <h2>申告のときに必要なもの</h2>
  <p>
    確定申告書に添えるのは、領収書そのものではなく<strong>「医療費控除の明細書」</strong>です。
    領収書から、この明細書を作って添付します。
  </p>
  <p>
    ただし、<strong>領収書は捨てないでください。</strong>
    明細書の内容を確かめるため、申告期限等から5年を経過する日までの間、
    提示または提出を求められることがあります（国税庁 No.1120）。
  </p>
  <p>
    加入している健康保険から「医療費通知」が届いている場合は、それを添付することで、
    明細書の記載を簡単にできます。
  </p>
  <div class="note">
    <p>
      <strong>去年の分、一昨年の分も申告できます。</strong>
      還付申告書は、確定申告の期間とは関係なく、その年の翌年1月1日から<strong>5年間</strong>提出できます
      （<a href="https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/2030.htm" target="_blank" rel="noopener">国税庁 No.2030 還付申告</a>）。
      「もう間に合わない」と思われている方は、一度ご確認ください。
    </p>
  </div>

  <h2>当院にお願いいただけること</h2>
  <p>
    領収書には、施術の内容を記載しています。
    乳輪・乳頭や傷跡でお受けになる方で、申告をお考えの場合は、
    <strong>カウンセリングのときにその旨をお伝えください。</strong>
    記載のしかたでご相談にのれることがあります。
  </p>
  <p>
    ただ、税の判断そのものには当院は関われません。
    <strong>控除の可否は、必ず税務署にご確認ください。</strong>
    お住まいの地域の税務署は、国税庁のサイトから調べられます。
  </p>

  <!-- faq:start -->
  <h2 id="faq">よくうかがうこと</h2>
  <div class="faq-list">
@@FAQ_HTML@@  </div>
  <!-- faq:end -->

  <div class="note">
    <p>
      <strong>このページについて。</strong>
      本文の考え方と数字は、国税庁のタックスアンサー No.1120・No.1122・No.1128・No.2030 と、
      日本乳房オンコプラスティックサージャリー学会の記載から取っています。
      税の最終的な判断は、お住まいの地域の税務署が行います。
      このページは、控除を受けられることをお約束するものではありません。
      なお、アートメイクは医療行為です。赤み・腫れ・内出血・感染・アレルギーが起こりうること、
      色は2〜3年かけて薄くなり完全には元に戻せないこと、
      MRI検査のときに注意が必要な場合があることを、あわせてご承知おきください。
    </p>
  </div>
"""

# 本文には「5%」「10%」のような % が出てくるため、書式指定ではなく置換で差し込みます。
BODY = BODY.replace("@@DATE_JA@@", PUBLISHED_JA)
BODY = BODY.replace("@@FAQ_HTML@@", "".join(
    '    <div class="faq-item"><button class="faq-q" type="button">' + q + "</button>\n"
    '      <div class="faq-a">' + a + "</div></div>\n"
    for q, a in FAQ
))

CRUMBS = """<nav class="crumbs" aria-label="パンくず">
  <a href="../../">取手市のアートメイク MOKO ARTMAKE</a> ／ <a href="../">読みもの</a> ／ アートメイクは医療費控除の対象になるのか
</nav>"""

REL = [
    ("../nyurin-artmake-saiken/", "乳房再建のあと、乳輪はどうなるのか",
     "形の再建のあとに残る、色のこと。"),
    ("../mayu-nakunatta-toki/", "抗がん剤で眉がなくなったとき、選べる4つの方法",
     "助成が使えるのはどれか。"),
    ("../../josei/", "アピアランスケア助成の使い方",
     "茨城県南と我孫子市の制度。"),
]

REL_HTML = "".join(
    '    <a class="rel-card" href="%s">\n'
    '      <div class="rel-name">%s</div>\n'
    '      <div class="rel-note">%s</div>\n'
    '    </a>\n' % (href, name, note)
    for href, name, note in REL
)


def build_ldjson():
    faq = {
        "@type": "FAQPage",
        "mainEntity": [
            {"@type": "Question", "name": q,
             "acceptedAnswer": {"@type": "Answer", "text": a}}
            for q, a in FAQ
        ],
    }
    crumbs = {
        "@type": "BreadcrumbList",
        "itemListElement": [
            {"@type": "ListItem", "position": 1,
             "name": "取手市のアートメイク MOKO ARTMAKE", "item": SITE + "/"},
            {"@type": "ListItem", "position": 2,
             "name": "読みもの", "item": SITE + "/blog/"},
            {"@type": "ListItem", "position": 3, "name": TITLE, "item": URL},
        ],
    }
    post = {
        "@type": "BlogPosting",
        "@id": URL + "#article",
        "headline": TITLE,
        "description": DESC,
        "inLanguage": "ja",
        "datePublished": PUBLISHED,
        "dateModified": PUBLISHED,
        "mainEntityOfPage": {"@type": "WebPage", "@id": URL},
        "author": {
            "@type": "Person",
            "name": "山口 智子",
            "jobTitle": "助産師・看護師／アートメイク担当",
            "url": SITE + "/",
        },
        "publisher": {
            "@type": "Organization",
            "name": "MOKO ARTMAKE（モコ アートメイク）",
            "url": SITE + "/",
        },
        "image": {
            "@type": "ImageObject",
            "url": SITE + "/images/og-image.jpg",
            "width": 1200,
            "height": 630,
        },
        "about": [
            {"@type": "Thing", "name": "医療費控除"},
            {"@type": "Thing", "name": "乳輪・乳頭アートメイク"},
            {"@type": "Thing", "name": "傷跡カモフラージュ"},
        ],
        "citation": [
            "https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1120.htm",
            "https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1122.htm",
            "https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1128.htm",
            "https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/2030.htm",
            "https://jopbs.or.jp/general/saiken/areola_nipple.html",
        ],
    }
    return json.dumps(
        {"@context": "https://schema.org", "@graph": [post, crumbs, faq]},
        ensure_ascii=False, indent=1)


def build_itemlist():
    # 相対リンク（../ や ../../）を、このページのURLを基準に絶対URLへ直します。
    # 単純な文字列結合だと ../../josei/ が /blog/josei/ になってしまうため、
    # urljoin で正しくたどらせます。
    from urllib.parse import urljoin
    return json.dumps({
        "@context": "https://schema.org",
        "@type": "ItemList",
        "itemListElement": [
            {"@type": "ListItem", "position": i + 1,
             "name": name,
             "url": urljoin(URL, href)}
            for i, (href, name, _n) in enumerate(REL)
        ],
    }, ensure_ascii=False, indent=1)


# ---------------------------------------------------------------------------

def sub_once(src, pattern, repl, label, required=True, flags=0):
    """ちょうど1回だけ置き換える。0回・2回以上なら止める。"""
    new, n = re.subn(pattern, lambda _m: repl, src, count=1, flags=flags)
    if n == 0:
        if required:
            raise SystemExit(
                "  ✗ ひな形の中に『%s』が見つかりません。ひな形の作りが変わっています。"
                "何も書き出さずに止めました。" % label)
        print("  ・%s は見つからなかったので、そのままにしました" % label)
        return src
    print("  ✓ %s" % label)
    return new


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--check", action="store_true",
                    help="書き出さずに、差し替えが成り立つかだけ見る")
    ap.add_argument("--template", default=TEMPLATE, help="ひな形にする読みもののページ")
    ap.add_argument("--out", default=OUT, help="書き出し先")
    args = ap.parse_args()

    if not os.path.exists(args.template):
        raise SystemExit(
            "  ✗ ひな形が見つかりません: %s\n"
            "    MOKOのサイトのフォルダで実行してください。"
            "（--template で別のページを指定することもできます）" % args.template)

    src = open(args.template, encoding="utf-8").read()
    print("ひな形: %s" % args.template)

    # --- head ---
    src = sub_once(src, r"<title>.*?</title>",
                   "<title>" + TITLE + "</title>", "題名", flags=re.S)
    src = sub_once(src, r'<meta\s+name="description"\s+content="[^"]*"\s*/?>',
                   '<meta name="description" content="' + DESC + '">', "説明文")
    src = sub_once(src, r'<link\s+rel="canonical"\s+href="[^"]*"\s*/?>',
                   '<link rel="canonical" href="' + URL + '">', "canonical")
    src = sub_once(src, r'<meta\s+property="og:title"\s+content="[^"]*"\s*/?>',
                   '<meta property="og:title" content="' + OG_TITLE + '">',
                   "og:title", required=False)
    src = sub_once(src, r'<meta\s+property="og:description"\s+content="[^"]*"\s*/?>',
                   '<meta property="og:description" content="' + OG_DESC + '">',
                   "og:description", required=False)
    src = sub_once(src, r'<meta\s+property="og:url"\s+content="[^"]*"\s*/?>',
                   '<meta property="og:url" content="' + URL + '">',
                   "og:url", required=False)
    src = sub_once(src, r'<meta\s+name="twitter:title"\s+content="[^"]*"\s*/?>',
                   '<meta name="twitter:title" content="' + OG_TITLE + '">',
                   "twitter:title", required=False)
    src = sub_once(src, r'<meta\s+name="twitter:description"\s+content="[^"]*"\s*/?>',
                   '<meta name="twitter:description" content="' + OG_DESC + '">',
                   "twitter:description", required=False)

    # --- 構造化データ（1つめ＝記事・パンくず・一問一答／2つめ＝関連記事）---
    blocks = re.findall(r'<script type="application/ld\+json">.*?</script>',
                        src, re.S)
    if not blocks:
        raise SystemExit("  ✗ ひな形に構造化データがありません。止めました。")
    src = src.replace(
        blocks[0],
        '<script type="application/ld+json">\n%s\n</script>' % build_ldjson(), 1)
    print("  ✓ 構造化データ（記事・パンくず・一問一答 %d件）" % len(FAQ))
    if len(blocks) > 1:
        src = src.replace(
            blocks[1],
            '<script type="application/ld+json">\n%s\n</script>' % build_itemlist(), 1)
        print("  ✓ 構造化データ（関連記事）")

    # --- パンくず ---
    src = sub_once(src, r'<nav class="crumbs".*?</nav>', CRUMBS,
                   "パンくず", flags=re.S)

    # --- 本文（kicker から post-foot の直前まで）---
    src = sub_once(src, r'<div class="kicker">.*?(?=<div class="post-foot">)',
                   BODY + "\n  ", "本文", flags=re.S)

    # --- 関連記事のカード ---
    src = sub_once(src, r'<div class="rel-grid">.*?</div>\s*(?=</article>|</div>)',
                   '<div class="rel-grid">\n%s  </div>\n  ' % REL_HTML,
                   "関連記事のカード", required=False, flags=re.S)

    if args.check:
        print("\n※ --check を付けて実行したので、書き出していません。")
        print("   差し替えはすべて成り立ちます。--check を外せば書き出します。")
        return 0

    os.makedirs(os.path.dirname(args.out), exist_ok=True)
    if os.path.exists(args.out):
        print("\n  ! %s はすでにあります。上書きします（控えを .bak-gen に残します）"
              % args.out)
        os.replace(args.out, args.out + ".bak-gen")
    open(args.out, "w", encoding="utf-8").write(src)

    print("\n書き出しました: %s （%d バイト）" % (args.out, len(src.encode("utf-8"))))
    print("")
    print("このあと、手で足していただくもの:")
    print("  1. sitemap.xml に 1 行      → 5-sitemap-llms-追記.md")
    print("  2. llms.txt のページ一覧に 1 行 → 5-sitemap-llms-追記.md")
    print("  3. blog/index.html の一覧にカードを 1 枚")
    print("  4. 公開後、Search Console で URL 検査 → インデックス登録をリクエスト")
    return 0


if __name__ == "__main__":
    sys.exit(main())
