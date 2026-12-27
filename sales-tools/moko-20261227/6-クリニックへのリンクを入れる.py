#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
MOKO の各ページから、かんの産婦人科クリニックへのリンクを入れます。

なぜ:
  MOKO の47ページは、すべて「かんの産婦人科クリニック」に触れています。
  それなのに、リンクは1本もありません。
  MOKO は、そのクリニックの中で施術しています。
  辿れないのは、来院される方にとっても不便です。

  また、MOKO から外に出ているリンクは、予約・LINE・Instagram・書体・地図だけで、
  よそのサイトへの発リンクが1本もない状態でした。
  施術場所へのリンクは、いちばん自然で、いちばん説明のつく1本です。

入れ方:
  各ページの本文に最初に出てくる「かんの産婦人科クリニック」だけをリンクにします。
  1ページにつき1本です。同じページに何本も貼ると、かえって不自然に見られます。

  次の場所には入れません（壊れるため・意味がないため）:
    - <head> の中（題名・説明文・構造化データ）
    - <script> <style> の中
    - タグの属性の中
    - すでに <a> でリンクになっているところ

使い方:
  cd <MOKOのサイトのフォルダ>
  python3 6-クリニックへのリンクを入れる.py --check   # どこに入るかを見るだけ
  python3 6-クリニックへのリンクを入れる.py           # 実際に入れる（.bak-clinic に控え）

※ 相手のサイト側にも1行入れていただく話は 4-クリニックとの相互リンク.md にあります。
　 こちらは MOKO 側だけの作業なので、先に進めて構いません。
"""

import argparse
import os
import re
import shutil
import sys

CLINIC_URL = "https://kanno-sanfujinka.com/"
NEEDLE = "かんの産婦人科クリニック"

LINK = '<a href="%s" target="_blank" rel="noopener">%s</a>' % (CLINIC_URL, NEEDLE)

SKIP_DIRS = {".git", "node_modules", "backups", "_backup-20261227", "_preview"}


def masked(html):
    """本文として扱ってよい位置を True にした配列を返す。

    タグの中・<head> の中・<script>/<style> の中・<a>…</a> の中は False。
    """
    ok = [True] * len(html)

    def block(pattern, flags=re.S | re.I):
        for m in re.finditer(pattern, html, flags):
            for i in range(m.start(), m.end()):
                ok[i] = False

    block(r"<head\b.*?</head>")
    block(r"<script\b.*?</script>")
    block(r"<style\b.*?</style>")
    block(r"<a\b.*?</a>")
    block(r"<!--.*?-->")
    block(r"<[^>]*>")  # タグそのもの
    return ok


def find_spot(html):
    """リンクにしてよい最初の『かんの産婦人科クリニック』の位置。無ければ None。"""
    ok = masked(html)
    for m in re.finditer(NEEDLE, html):
        if all(ok[i] for i in range(m.start(), m.end())):
            return m.start()
    return None


def find_html(root):
    for dirpath, dirnames, filenames in os.walk(root):
        dirnames[:] = [d for d in dirnames
                       if d not in SKIP_DIRS and not d.startswith(".")]
        for fn in filenames:
            if fn.endswith(".html"):
                yield os.path.join(dirpath, fn)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--check", action="store_true",
                    help="入れずに、どこに入るかだけを出す")
    ap.add_argument("--root", default=".", help="MOKOのサイトのフォルダ")
    ap.add_argument("--url", default=CLINIC_URL, help="クリニックのサイトのURL")
    args = ap.parse_args()

    link = '<a href="%s" target="_blank" rel="noopener">%s</a>' % (args.url, NEEDLE)

    done = already = none = 0

    for path in sorted(find_html(args.root)):
        src = open(path, encoding="utf-8").read()

        if args.url in src:
            already += 1
            continue

        spot = find_spot(src)
        if spot is None:
            if NEEDLE in src:
                none += 1
                print("  ・%s  本文に入れられる場所がありません（見出し画像などの可能性）"
                      % path)
            continue

        before = re.sub(r"\s+", " ", src[max(0, spot - 28):spot])
        after = re.sub(r"\s+", " ", src[spot + len(NEEDLE):spot + len(NEEDLE) + 18])
        print("→ %s" % path)
        print("    …%s【%s】%s…" % (before, NEEDLE, after))
        done += 1

        if not args.check:
            shutil.copy2(path, path + ".bak-clinic")
            out = src[:spot] + link + src[spot + len(NEEDLE):]
            open(path, "w", encoding="utf-8").write(out)

    print("")
    print("入れた %d 件 ／ すでに入っている %d 件 ／ 入れる場所が無い %d 件"
          % (done, already, none))
    print("リンク先: %s" % args.url)
    if args.check:
        print("※ --check を付けて実行したので、ファイルは変えていません。")
    else:
        print("※ 変える前の控えを .bak-clinic として残しました。")
        print("   戻すときは、.bak-clinic を元の名前に戻してください。")
        print("")
        print("   公開する前に、控えのファイルを消してください:")
        print("     find . -name '*.bak-clinic' -delete")
    return 0


if __name__ == "__main__":
    sys.exit(main())
