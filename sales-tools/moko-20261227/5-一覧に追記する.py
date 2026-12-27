#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
新しく作った「医療費控除」のページを、3つの一覧に載せます。

  ① sitemap.xml          検索エンジンに場所を知らせる一覧
  ② llms.txt             AIに中身を知らせる一覧
  ③ blog/index.html      読みもの一覧のカード

`2-医療費控除のページを作る.py` を流したあとに使ってください。

これまで「5-sitemap-llms-一覧への追記.md」に手順として書いていたものを、
そのまま実行できる形にしました。手で3か所を直すと、1か所忘れます。

使い方:
    python3 5-一覧に追記する.py --check            # 何が変わるか見るだけ
    python3 5-一覧に追記する.py                    # 実際に書き足す
    python3 5-一覧に追記する.py --root ~/moko      # サイトの置き場所を指定

安全のために:
  ・もう載っていれば、何もしません。2回流しても二重になりません。
  ・目印が見つからなければ、1文字も書き換えずに止まります。
  ・書き換える前に .bak-list という控えを作ります。
  ・戻すとき:  mv sitemap.xml.bak-list sitemap.xml
"""

import argparse
import os
import re
import sys

URL = "https://moko-artmake.com/blog/iryohi-koujo/"
SLUG = "iryohi-koujo"
DATE_ISO = "2026-12-27"
DATE_JA = "2026年12月27日"
TITLE = "アートメイクは医療費控除の対象になるのか"
EXCERPT = "眉とリップは対象外。乳輪・乳頭と傷跡は対象になる可能性があります。国税庁の考え方から整理しました。"
LLMS_DESC = (
    "眉とリップは「容ぼうを美化するための費用」にあたるため対象外と考えるのが自然です。"
    "乳輪・乳頭と傷跡カモフラージュは、手術のあとに対して行うものなので対象になる可能性があります。"
    "国税庁のタックスアンサーをもとに、戻る金額の計算、通院の交通費、申告に要るものまで整理しました。"
    "最終的な判断は税務署によります。"
)
LLMS_PRICE_LINE = (
    "- 医療費控除: 眉・リップは対象外と考えるのが自然。"
    f"乳輪・乳頭と傷跡は対象になる可能性がある（最終判断は税務署）。詳しくは {URL}"
)

GREEN, YELLOW, RED, OFF = "\033[32m", "\033[33m", "\033[31m", "\033[0m"


def die(msg):
    print(f"{RED}  ✗ {msg}{OFF}")
    print("    1文字も書き換えていません。")
    sys.exit(1)


def read(path):
    if not os.path.exists(path):
        die(f"見つかりません: {path}")
    with open(path, encoding="utf-8") as f:
        return f.read()


def write(path, text, check):
    if check:
        return
    bak = path + ".bak-list"
    if not os.path.exists(bak):
        with open(bak, "w", encoding="utf-8") as f:
            f.write(read(path))
    with open(path, "w", encoding="utf-8") as f:
        f.write(text)


# ---------------------------------------------------------------- ① sitemap
def do_sitemap(root, check):
    path = os.path.join(root, "sitemap.xml")
    s = read(path)
    before = s.count("<loc>")

    if URL in s:
        print(f"{YELLOW}  ① sitemap.xml   もう載っています（URL {before}件）{OFF}")
        return False

    # 読みもの一覧（/blog/）の項目のすぐ下に入れる。並び順をそろえるため。
    anchor = re.search(
        r"[ \t]*<url>\s*<loc>https://moko-artmake\.com/blog/</loc>[\s\S]*?</url>\n", s
    )
    if not anchor:
        die("sitemap.xml の中に /blog/ の項目が見つかりません。作りが変わっています。")

    indent = re.match(r"[ \t]*", anchor.group(0)).group(0)
    block = (
        f"{indent}<url>\n"
        f"{indent}  <loc>{URL}</loc>\n"
        f"{indent}  <lastmod>{DATE_ISO}</lastmod>\n"
        f"{indent}  <changefreq>monthly</changefreq>\n"
        f"{indent}  <priority>0.7</priority>\n"
        f"{indent}</url>\n"
    )
    s = s[: anchor.end()] + block + s[anchor.end():]

    # XMLとして読めるかを必ず確かめてから書く
    try:
        import xml.dom.minidom

        xml.dom.minidom.parseString(s)
    except Exception as e:
        die(f"書き足した sitemap.xml がXMLとして壊れています: {e}")

    write(path, s, check)
    print(f"{GREEN}  ① sitemap.xml   1件足しました（URL {before} → {before + 1}件）{OFF}")
    return True


# ---------------------------------------------------------------- ② llms.txt
def do_llms(root, check):
    path = os.path.join(root, "llms.txt")
    s = read(path)
    changed = False

    if URL in s:
        print(f"{YELLOW}  ② llms.txt      もう載っています{OFF}")
        return False

    # 読みもの節の、一覧ページの行のすぐ下に入れる
    anchor = re.search(
        r"- \[アートメイクの読みもの\]\(https://moko-artmake\.com/blog/\):[^\n]*\n", s
    )
    if not anchor:
        die("llms.txt の中に「アートメイクの読みもの」の行が見つかりません。作りが変わっています。")

    line = f"- [{TITLE}]({URL}): {LLMS_DESC}\n"
    s = s[: anchor.end()] + line + s[anchor.end():]
    changed = True

    # 料金の節にも1行。AIが費用の質問に答えるときに使われる。
    price = re.search(r"\n## 料金[^\n]*\n", s)
    if price:
        # その節の最後の「- 」の行のあとに入れる
        rest = s[price.end():]
        nxt = re.search(r"\n## ", rest)
        section = rest[: nxt.start()] if nxt else rest
        last = None
        for m in re.finditer(r"^- [^\n]*\n", section, re.M):
            last = m
        if last:
            at = price.end() + last.end()
            s = s[:at] + LLMS_PRICE_LINE + "\n" + s[at:]
            print(f"{GREEN}     （料金の節にも1行足しました）{OFF}")
        else:
            print(f"{YELLOW}     （料金の節に「- 」の行が無いため、そちらは足していません）{OFF}")
    else:
        print(f"{YELLOW}     （「## 料金」の節が無いため、そちらは足していません）{OFF}")

    write(path, s, check)
    print(f"{GREEN}  ② llms.txt      読みもの節に1行足しました{OFF}")
    return changed


# ------------------------------------------------------- ③ blog/index.html
def do_blog_index(root, check):
    path = os.path.join(root, "blog", "index.html")
    s = read(path)
    before = s.count('class="post-card"')

    if f'href="{SLUG}/"' in s:
        print(f"{YELLOW}  ③ blog/index.html もう載っています（カード {before}枚）{OFF}")
        return False

    anchor = re.search(r'<div class="post-list">\s*\n', s)
    if not anchor:
        die('blog/index.html に <div class="post-list"> が見つかりません。作りが変わっています。')

    # いま並んでいるカードと同じ形にする（クラス名を勝手に作らない）
    sample = re.search(r'[ \t]*<a class="post-card" href="', s)
    indent = re.match(r"[ \t]*", sample.group(0)).group(0) if sample else "    "

    card = (
        f'{indent}<a class="post-card" href="{SLUG}/">\n'
        f'{indent}  <div class="post-card-date">{DATE_JA}</div>\n'
        f'{indent}  <div class="post-card-title">{TITLE}</div>\n'
        f'{indent}  <div class="post-card-ex">{EXCERPT}</div>\n'
        f"{indent}</a>\n"
    )
    s = s[: anchor.end()] + card + s[anchor.end():]

    write(path, s, check)
    print(f"{GREEN}  ③ blog/index.html 先頭に1枚足しました（カード {before} → {before + 1}枚）{OFF}")
    return True


def main():
    ap = argparse.ArgumentParser(description="新しいページを3つの一覧に載せます")
    ap.add_argument("--root", default=".", help="MOKOサイトの置き場所（既定: いまの場所）")
    ap.add_argument("--check", action="store_true", help="書き換えずに、変わるところだけ見る")
    a = ap.parse_args()
    root = os.path.abspath(os.path.expanduser(a.root))

    print(f"\n  置き場所: {root}")
    if a.check:
        print(f"  {YELLOW}（--check を付けたので、書き換えません）{OFF}")
    print()

    page = os.path.join(root, "blog", SLUG, "index.html")
    if not os.path.exists(page):
        print(f"{YELLOW}  注意: {page} がまだありません。{OFF}")
        print("       先に 2-医療費控除のページを作る.py を流してください。")
        print("       （一覧にだけ載せると、開けないリンクができます）\n")
        if not a.check:
            sys.exit(1)

    n = 0
    n += 1 if do_sitemap(root, a.check) else 0
    n += 1 if do_llms(root, a.check) else 0
    n += 1 if do_blog_index(root, a.check) else 0

    print()
    if n == 0:
        print("  変わるところはありませんでした。")
    elif a.check:
        print(f"  {n}か所が変わります。書き足すときは --check を外してください。")
    else:
        print(f"  {GREEN}{n}か所に足しました。控えは .bak-list です。{OFF}")
        print("\n  公開したあと、必ず:")
        print("    1. Search Console で " + URL + " を URL 検査 →「インデックス登録をリクエスト」")
        print("    2. Search Console → サイトマップ → sitemap.xml を送信し直す")
    print()


if __name__ == "__main__":
    main()
