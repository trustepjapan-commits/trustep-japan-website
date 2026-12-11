#!/usr/bin/env node
/**
 * 検索の管理の画面（Google Search Console）の登録だけを見る、小さな関門。
 *
 * なぜ別に分けてあるか:
 *   tools/check-seo.mjs は検索対策の全体を見るので、別の作業のページが原因でも止まる。
 *   「ファイルを選んで公開する」ときに全体の点検を挟むと、自分と関係のないところで
 *   止められて、やがて関門ごと外されてしまう。
 *   ここは登録が外れるかどうかの1点だけを見る。だから選んで公開するときも挟める。
 *
 * 見るもの（tools/seo-targets.mjs の searchConsoleGuards が控え）:
 *   - トップページの中に、確認のタグが入っているか
 *   - 確認用のファイルが残っているか
 *
 * どちらかが消えると会社サイトの登録が外れ、検索の数字が取れなくなる。
 * 数字はさかのぼって取れないので、消えたまま公開させない。
 */

import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import process from 'node:process';
import { searchConsoleGuards } from './seo-targets.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const problems = [];
const notes = [];

/* --live … 公開した「あと」に、本番のサーバーを実際に見に行く。
   手元にファイルが残っていても、サーバー側だけ消えていることがある。
   そこは手元を見ているだけでは気づけない。 */
const live = process.argv.includes('--live');
const SITE = process.env.SITE_HOST || 'trustep-japan.co.jp';

for (const g of searchConsoleGuards || []) {
  const f = join(ROOT, g.ページ);
  if (!existsSync(f)) {
    problems.push(
      `検索の管理の画面の確認の${g.種類}がありません: ${g.ページ}` +
        '（消えると会社サイトの登録が外れ、検索の数字が取れなくなります）'
    );
    continue;
  }
  if (!readFileSync(f, 'utf8').includes(g.値)) {
    problems.push(
      `[${g.ページ}] に検索の管理の画面の確認の値が入っていません（控え: ${g.値}）。` +
        '登録し直して値が変わったのなら tools/seo-targets.mjs の控えも直してください'
    );
  } else {
    notes.push(`    ${g.種類}: ${g.ページ} に確認の値が入っています`);
  }
}

if (live) {
  for (const g of searchConsoleGuards || []) {
    const url =
      g.ページ === 'index.html' ? `https://${SITE}/` : `https://${SITE}/${g.ページ}`;
    try {
      const res = await fetch(url, {
        headers: { 'user-agent': 'trustep-search-console-check' },
        redirect: 'follow'
      });
      if (res.status !== 200) {
        problems.push(
          `本番の ${url} が ${res.status} を返しました` +
            `（確認の${g.種類}が公開先に無いと、登録が外れます）`
        );
        continue;
      }
      const body = await res.text();
      if (!body.includes(g.値)) {
        problems.push(
          `本番の ${url} に確認の値が入っていません（控え: ${g.値}）。` +
            '手元には残っていても、公開先だけ消えている状態です'
        );
      } else {
        notes.push(`    本番の${g.種類}: ${url} に確認の値が出ています`);
      }
    } catch (e) {
      problems.push(`本番の ${url} に接続できませんでした: ${e.message}`);
    }
  }
}

console.log('  検索の管理の画面の登録');
notes.forEach((n) => console.log(n));

if (problems.length) {
  console.log('');
  console.log(`  ✗ ${problems.length} 件、直すところがあります`);
  problems.forEach((p) => console.log(`    - ${p}`));
  console.log('');
  console.log('  登録が外れると、検索の数字はさかのぼって取れません。直してから公開してください。');
  process.exit(1);
}
