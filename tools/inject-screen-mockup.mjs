#!/usr/bin/env node
/**
 * 記事に「画面の見本」の節を差し込む道具
 *
 * つかいかた:
 *   node tools/inject-screen-mockup.mjs            … 設定にある記事すべてへ
 *   node tools/inject-screen-mockup.mjs --slug xxx … 1本だけ
 *
 * しくみ:
 *   tools/screen-mockups/<slug>.html を、記事の指定した見出しの直前に入れます。
 *   目印（<!-- screen-mockup:start --> 〜 end）で囲むので、何度走らせても二重になりません。
 *   記事を build-articles.mjs で作り直したあとに、もう一度これを走らせてください。
 *   差し込んだあと、本文の見出しの通し番号を振り直します。
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MOCK_DIR = path.join(ROOT, 'tools', 'screen-mockups');

// slug → { file: 記事のパス, beforeH2: この見出しの直前に入れる }
const TARGETS = {
  'koji-daicho-mihon': {
    file: 'blog/2026-12-21-koji-daicho-mihon.html',
    beforeH2: '建設業法で決まっていること',
  },
  'setsubi-tenkenhyo-mihon': {
    file: 'blog/2026-12-21-setsubi-tenkenhyo-mihon.html',
    beforeH2: 'まとめ',
  },
};

// 業種ページ（industries/*.html）は industries.json から節を組み立てて入れる
const IND_DATA = path.join(MOCK_DIR, 'industries.json');
const IND_BEFORE = '<!-- 実績・構成例 -->';

const START = '<!-- screen-mockup:start -->';
const END = '<!-- screen-mockup:end -->';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** セルの記法をHTMLにする（記法は industries.json の _記法 を見てください） */
function cell(raw, isHead = false) {
  let v = String(raw);
  let cls = '';
  if (v.startsWith('@sel')) v = v.slice(4);
  if (v.startsWith('>')) { cls = ' class="num"'; v = v.slice(1); }
  if (isHead) return `<th scope="col"${cls}>${esc(v)}</th>`;

  let inner;
  if (v.startsWith('%')) {
    const n = parseInt(v.slice(1), 10);
    const w = Math.max(0, Math.min(100, n));
    const warn = w >= 80 ? ' class="is-warn"' : '';
    const b = w >= 80 ? ' class="warn"' : '';
    inner = `<span class="idm-bar2"><i style="width:${w}%"${warn}></i></span><b${b}>${w}%</b>`;
  } else if (v.startsWith('*!')) {
    inner = `<span class="idm-pill is-warn">${esc(v.slice(2))}</span>`;
  } else if (v.startsWith('*+')) {
    inner = `<span class="idm-pill is-ok">${esc(v.slice(2))}</span>`;
  } else if (v.startsWith('*')) {
    inner = `<span class="idm-pill">${esc(v.slice(1))}</span>`;
  } else if (v.startsWith('!')) {
    inner = `<b class="warn">${esc(v.slice(1))}</b>`;
  } else if (v.startsWith('+')) {
    inner = `<span class="ok">${esc(v.slice(1))}</span>`;
  } else {
    inner = esc(v);
  }
  return `<td${cls}>${inner}</td>`;
}

/** 業種ページに入れる「画面の見本」の節を組み立てる */
function buildIndustrySection(d) {
  const tabs = d.tabs.map((t, i) => `<span class="idm-tab${i === 0 ? ' is-on' : ''}">${esc(t)}</span>`).join('');
  const head = d.head.map((h) => cell(h, true)).join('');
  const rows = d.rows
    .map((r) => {
      const sel = String(r[0]).startsWith('@sel') ? ' class="is-sel"' : '';
      return `          <tr${sel}>${r.map((c) => cell(c)).join('')}</tr>`;
    })
    .join('\n');
  const cards = d.cards
    .map(
      (c) =>
        `          <div class="idm-card${c.hi ? ' is-hi' : ''}"><span>${esc(c.label)}</span><b>${esc(c.value)}</b>${
          c.sub ? `<em>${esc(c.sub)}</em>` : ''
        }</div>`
    )
    .join('\n');

  return `    <!-- 画面の見本 -->
    <section class="tj-sec tj-sec--soft">
      <div class="tj-wrap">
        <p class="tj-eyebrow">Screen Sample</p>
        <h2 class="tj-h2">${esc(d.h2)}</h2>
        <p class="tj-lead">${esc(d.lead)}</p>
        <div class="idm">
          <div class="idm-win">
            <div class="idm-bar"><span class="idm-dot"></span><span class="idm-dot"></span><span class="idm-dot"></span><span class="idm-title">${esc(
              d.app
            )}</span></div>
            <div class="idm-tabs">${tabs}</div>
            <div class="idm-body">
              <div class="idm-sec">${esc(d.sec1)}</div>
              <div class="idm-tblwrap">
                <table class="idm-tbl">
                  <thead><tr>${head}</tr></thead>
                  <tbody>
${rows}
                  </tbody>
                </table>
              </div>
              <p class="idm-swipe">※ 細い画面では、表を横に動かすと残りの欄が見られます</p>
              <div class="idm-sec">${esc(d.sec2)}</div>
              <div class="idm-cards">
${cards}
              </div>
            </div>
          </div>
        </div>
        <p class="idm-note">この画面は、当社がお作りするシステムの見本です。表示している会社名・数値・担当者名は、説明のために作った例で、特定のお客様のデータではありません。画面の形は、御社の業務に合わせてお作りします。</p>
      </div>
    </section>

`;
}

function injectIndustries(only) {
  if (!fs.existsSync(IND_DATA)) {
    console.log(`  ${C.r}✗${C.x} 業種の見本データがありません: tools/screen-mockups/industries.json`);
    return [0, 0];
  }
  const all = JSON.parse(fs.readFileSync(IND_DATA, 'utf8'));
  const list = Object.entries(all).filter(([k]) => !k.startsWith('_') && (!only || k === only));
  let ok = 0;
  for (const [slug, d] of list) {
    const file = `industries/${slug}.html`;
    const p = path.join(ROOT, file);
    if (!fs.existsSync(p)) {
      console.log(`  ${C.r}✗${C.x} ページがありません: ${file}`);
      continue;
    }
    let html = fs.readFileSync(p, 'utf8');
    const had = html.includes(START);
    if (had) html = html.replace(new RegExp(`[ \\t]*${START}[\\s\\S]*?${END}\\n*`), '');
    if (!html.includes(IND_BEFORE)) {
      console.log(`  ${C.r}✗${C.x} 入れる場所が見つかりません: ${file}`);
      continue;
    }
    const block = `${START}\n${buildIndustrySection(d)}${END}\n\n    `;
    html = html.replace(IND_BEFORE, `${block}${IND_BEFORE}`);
    fs.writeFileSync(p, html);
    console.log(`  ${C.g}✓${C.x} ${file}  ${C.d}（${had ? '入れ替え' : '新しく追加'}・${d.app}）${C.x}`);
    ok += 1;
  }
  return [ok, list.length];
}

const C = { g: '\x1b[0;32m', y: '\x1b[1;33m', r: '\x1b[0;31m', d: '\x1b[2m', x: '\x1b[0m' };

/** 本文の見出し（属性なしの h2、「よくある質問」は除く）に通し番号を振り直す */
function renumber(html) {
  let n = 0;
  return html.replace(/<h2>([^<]*)<\/h2>/g, (all, text) => {
    const bare = text.replace(/^\s*\d+\.\s*/, '').trim();
    if (bare === 'よくある質問') return `<h2>${bare}</h2>`;
    n += 1;
    return `<h2>${n}. ${bare}</h2>`;
  });
}

function injectOne(slug, conf) {
  const mockPath = path.join(MOCK_DIR, `${slug}.html`);
  const artPath = path.join(ROOT, conf.file);

  if (!fs.existsSync(mockPath)) {
    console.log(`  ${C.r}✗${C.x} 見本がありません: tools/screen-mockups/${slug}.html`);
    return false;
  }
  if (!fs.existsSync(artPath)) {
    console.log(`  ${C.r}✗${C.x} 記事がありません: ${conf.file}`);
    return false;
  }

  const mock = fs.readFileSync(mockPath, 'utf8').trim();
  let html = fs.readFileSync(artPath, 'utf8');
  const before = html;

  // すでに入っていれば、いったん外す
  const had = html.includes(START);
  if (had) {
    html = html.replace(new RegExp(`\\n?${START}[\\s\\S]*?${END}\\n?`), '\n');
  }

  // 入れる場所を探す（番号が付いていても見つかるように）
  const re = new RegExp(`<h2>(?:\\d+\\.\\s*)*${conf.beforeH2.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}</h2>`);
  const m = html.match(re);
  if (!m) {
    console.log(`  ${C.r}✗${C.x} 入れる場所が見つかりません（見出し「${conf.beforeH2}」）: ${conf.file}`);
    return false;
  }

  const block = `\n${START}\n${mock}\n${END}\n\n`;
  html = html.replace(re, `${block}${m[0]}`);
  html = renumber(html);

  if (html === before) {
    console.log(`  ${C.d}─${C.x} 変わりません: ${conf.file}`);
    return true;
  }

  fs.writeFileSync(artPath, html);
  const h2n = (html.match(/<h2>\d+\.\s/g) || []).length;
  console.log(`  ${C.g}✓${C.x} ${conf.file}  ${C.d}（${had ? '入れ替え' : '新しく追加'}・見出し ${h2n} 個に番号）${C.x}`);
  return true;
}

function main() {
  const args = process.argv.slice(2);
  const i = args.indexOf('--slug');
  const only = i >= 0 ? args[i + 1] : null;
  const mode = args.includes('--industries') ? 'ind' : args.includes('--articles') ? 'art' : 'all';

  let ok = 0;
  let total = 0;

  if (mode !== 'ind') {
    const list = Object.entries(TARGETS).filter(([s]) => !only || s === only);
    if (list.length > 0) {
      console.log(`\n  ${C.y}記事へ画面の見本を差し込みます（${list.length} 本）${C.x}\n`);
      for (const [slug, conf] of list) if (injectOne(slug, conf)) ok += 1;
      total += list.length;
    } else if (mode === 'art') {
      console.log(`\n  ${C.y}その記事は設定にありません: ${only}${C.x}`);
      console.log(`  ${C.d}設定にあるのは: ${Object.keys(TARGETS).join(' / ')}${C.x}\n`);
      process.exit(1);
    }
  }

  if (mode !== 'art') {
    console.log(`\n  ${C.y}業種ページへ画面の見本を差し込みます${C.x}\n`);
    const [a, b] = injectIndustries(only);
    ok += a;
    total += b;
  }

  console.log(`\n  終わり: ${ok} / ${total} ページ\n`);
  if (ok < total) process.exit(1);
}

main();
