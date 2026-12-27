#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
MOKO ARTMAKE の題名（<title>）を、検索結果で切られない長さに書き直します。

なぜ直すか:
  Google が検索結果に出す題名は、日本語でおよそ 32 字までです。
  いまの題名は 37〜58 字で、47 本中 46 本が切れています。
  切られているのは後ろ半分で、そこに「｜MOKO ARTMAKE」が入っています。
  まだ名前で検索される段階ではないので、いちばん大事な 13 字を
  まだ知られていない名前に使っている状態です。

使い方:
  cd <MOKOのサイトのフォルダ>
  python3 1-題名を書き直す.py --check     # 何がどう変わるかを見るだけ（書き換えません）
  python3 1-題名を書き直す.py             # 実際に書き換える（.bak-title に控えを残します）

仕組み:
  各ページの <link rel="canonical"> の URL を鍵にして、下の表から新しい題名を引きます。
  ファイルの置き場所が変わっていても正しく当たります。
  表に無い URL のページは、何もせずに飛ばします。
"""

import argparse
import os
import re
import shutil
import sys
import unicodedata

# ---------------------------------------------------------------------------
# URL → 新しい題名
# ---------------------------------------------------------------------------
NEW_TITLES = {
    # --- 施術・案内のページ ---
    "https://moko-artmake.com/":
        "取手市藤代のアートメイク｜現役助産師が担当｜MOKO",
    "https://moko-artmake.com/nyurin/":
        "乳輪・乳頭アートメイク｜茨城県取手市・助産師が担当",
    "https://moko-artmake.com/kizuato/":
        "傷跡カモフラージュ｜帝王切開の傷あと・手術痕｜取手市",
    "https://moko-artmake.com/appearance/":
        "アピアランスケア｜がん治療と眉・まつ毛・乳輪｜取手市",
    "https://moko-artmake.com/ninshin-junyu/":
        "妊娠中・授乳中のアートメイク｜受けられる時期の早見表",
    "https://moko-artmake.com/josei/":
        "アピアランスケア助成の使い方｜茨城県南と我孫子市",
    "https://moko-artmake.com/privacy/":
        "このサイトについて｜アクセス解析と情報の外部送信",
    "https://moko-artmake.com/blog/":
        "アートメイクの読みもの｜助産師が答えます（取手市）",

    # --- 地域のページ ---
    "https://moko-artmake.com/kennan/":
        "茨城県のアートメイク｜取手市藤代・助産師が担当",
    "https://moko-artmake.com/tokyo-chiba/":
        "千葉・東京からのアートメイク｜上野から常磐線40分",
    "https://moko-artmake.com/ryugasaki/":
        "龍ケ崎市のアートメイク｜常磐線で1駅・助産師が担当",
    "https://moko-artmake.com/moriya/":
        "守谷市のアートメイク｜車で約23分・助産師が担当",
    "https://moko-artmake.com/abiko/":
        "我孫子市のアートメイク｜常磐線で11分・助産師が担当",
    "https://moko-artmake.com/ushiku/":
        "牛久市のアートメイク｜車で約15分・助産師が担当",
    "https://moko-artmake.com/tsuchiura/":
        "土浦市のアートメイク｜車で約32分・助産師が担当",
    "https://moko-artmake.com/tsukuba/":
        "つくば市のアートメイク｜車で約34分・助産師が担当",
    # 下の5本は、作業書の「2.」でまとめることを勧めています。
    # まとめるまでの間も、切れたままにしておく理由はないので直します。
    "https://moko-artmake.com/ami/":
        "阿見町のアートメイク｜車で約28分・助産師が担当",
    "https://moko-artmake.com/inashiki/":
        "稲敷市のアートメイク｜車で約33分・助産師が担当",
    "https://moko-artmake.com/tone/":
        "利根町のアートメイク｜車で約13分・助産師が担当",
    "https://moko-artmake.com/kawachi/":
        "河内町のアートメイク｜車で約22分・助産師が担当",
    "https://moko-artmake.com/tsukubamirai/":
        "つくばみらい市のアートメイク｜車で約21分・助産師",

    # --- 読みもの ---
    "https://moko-artmake.com/blog/artmake-shippai-genin/":
        "眉アートメイクで失敗したと感じる原因と、防ぎ方",
    "https://moko-artmake.com/blog/nyurin-artmake-saiken/":
        "乳房再建のあと、乳輪はどうなるのか",
    "https://moko-artmake.com/blog/teichaku-1kagetsu/":
        "アートメイクが1回で終わらない理由｜定着の1か月",
    "https://moko-artmake.com/blog/shujutsugo-kasugoshikata/":
        "アートメイク後の1週間｜ダウンタイムの過ごし方",
    "https://moko-artmake.com/blog/sango-junyuchu/":
        "産後・授乳中のアートメイク｜託児所のある施設",
    "https://moko-artmake.com/blog/dansei-mayu-artmake/":
        "男性の眉アートメイク｜取手市・男女問わず対応",
    "https://moko-artmake.com/blog/ibaraki-artmake-erabikata/":
        "アートメイクの選び方｜後悔しない6つの確認事項",
    "https://moko-artmake.com/blog/masui-itami-ninshin/":
        "アートメイクの麻酔と痛み｜妊娠中・授乳中の判断",
    "https://moko-artmake.com/blog/kizuato-camouflage/":
        "傷跡を目立たなくする方法｜傷跡カモフラージュ",
    "https://moko-artmake.com/blog/teiosekkai-kizuato/":
        "帝王切開の傷あとは、これからどう変わるのか",
    "https://moko-artmake.com/blog/mayu-nakunatta-toki/":
        "抗がん剤で眉がなくなったとき、選べる4つの方法",
    "https://moko-artmake.com/blog/nyurin-mri/":
        "乳輪アートメイクのあと、MRI検査は受けられるか",
    "https://moko-artmake.com/blog/shujii-soudan/":
        "乳輪アートメイクを主治医にどう伝えるか",
    "https://moko-artmake.com/blog/lip-koukai/":
        "リップアートメイクで後悔する人と、しない人",
    "https://moko-artmake.com/blog/artmake-jokyo/":
        "アートメイクを消したい・直したいとき",
    "https://moko-artmake.com/blog/shikaku-houritsu/":
        "助産師・看護師がアートメイクをしてよい理由",
    "https://moko-artmake.com/blog/teiosekkai-yuchaku/":
        "帝王切開の傷あとの、ひきつれと癒着のこと",
    "https://moko-artmake.com/blog/artmake-shusei/":
        "他院のアートメイクを直せる場合と、直せない場合",
    "https://moko-artmake.com/blog/artmake-ihou/":
        "アートメイクは違法と言われるのはなぜか",
    "https://moko-artmake.com/blog/ukerarenai-hito/":
        "アートメイクを受けられない方｜持病・お薬・体質",
    "https://moko-artmake.com/blog/nannen-motsu/":
        "アートメイクは何年もつのか｜薄くなる速さ",
    "https://moko-artmake.com/blog/artmake-10nengo/":
        "アートメイクの10年後はどうなるのか",
    "https://moko-artmake.com/blog/mayu-tattoo-chigai/":
        "眉毛タトゥーとアートメイクは違うのか",
    "https://moko-artmake.com/blog/hokuro-artmake/":
        "ほくろのアートメイクとは｜入れる前に知ること",
    "https://moko-artmake.com/blog/teiosekkai-nyuinchu/":
        "帝王切開のあと、入院中の体はどう戻るのか",
    "https://moko-artmake.com/blog/shashin-kuchikomi/":
        "仕上がりの写真や口コミは、どこまで当てになるか",

    # --- 新しく足すページ（2-医療費控除のページを作る.py で作ります）---
    "https://moko-artmake.com/blog/iryohi-koujo/":
        "アートメイクは医療費控除の対象になるのか",
}

TITLE_RE = re.compile(r"<title>(.*?)</title>", re.S)
CANON_RE = re.compile(r'<link\s+rel="canonical"\s+href="([^"]+)"', re.I)

# 検索結果で表示される目安（全角換算）
LIMIT = 32


def width(s):
    """全角を2、半角を1として数え、2で割った『全角換算の字数』を返す。"""
    w = 0
    for ch in s:
        w += 2 if unicodedata.east_asian_width(ch) in "WFA" else 1
    return w / 2


def find_html(root):
    skip = {".git", "node_modules", "backups", "_preview", ".bak"}
    for dirpath, dirnames, filenames in os.walk(root):
        dirnames[:] = [d for d in dirnames
                       if d not in skip and not d.startswith(".")]
        for fn in filenames:
            if fn.endswith(".html"):
                yield os.path.join(dirpath, fn)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--check", action="store_true",
                    help="書き換えずに、変わるところだけを出す")
    ap.add_argument("--root", default=".",
                    help="MOKOのサイトのフォルダ（既定: いまの場所）")
    args = ap.parse_args()

    changed = skipped = unknown = 0
    rows = []

    for path in sorted(find_html(args.root)):
        src = open(path, encoding="utf-8").read()

        mc = CANON_RE.search(src)
        if not mc:
            continue
        url = mc.group(1)

        new = NEW_TITLES.get(url)
        if new is None:
            unknown += 1
            rows.append(("?", path, url, "", ""))
            continue

        mt = TITLE_RE.search(src)
        if not mt:
            continue
        old = mt.group(1).strip()

        if old == new:
            skipped += 1
            continue

        rows.append(("→", path, url, old, new))
        changed += 1

        if not args.check:
            shutil.copy2(path, path + ".bak-title")
            out = TITLE_RE.sub(
                lambda _m: "<title>" + new + "</title>", src, count=1)
            open(path, "w", encoding="utf-8").write(out)

    for mark, path, url, old, new in rows:
        if mark == "?":
            print("  表に無いURLのため飛ばしました: %s （%s）" % (url, path))
            continue
        print("%s %s" % (mark, path))
        print("    前 (%4.1f字) %s" % (width(old), old))
        print("    後 (%4.1f字) %s%s" % (
            width(new), new, "  ★まだ32字を超えています" if width(new) > LIMIT else ""))

    print("")
    print("書き換え %d 件 ／ すでに同じ %d 件 ／ 表に無い %d 件"
          % (changed, skipped, unknown))
    if args.check:
        print("※ --check を付けて実行したので、ファイルは変えていません。")
    else:
        print("※ 変える前の控えを、各ファイルの横に .bak-title として残しました。")
        print("   戻すときは、.bak-title を元の名前に戻してください。")
    return 0


if __name__ == "__main__":
    sys.exit(main())
