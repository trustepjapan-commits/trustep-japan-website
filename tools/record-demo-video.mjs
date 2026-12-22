/**
 * ============================================================================
 *  TRUSTEP JAPAN - デモシステムの操作動画を撮る
 *  (tools/record-demo-video.mjs)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 *  当社のテンプレート等に相当する部分の権利は当社に留保されます。
 * ----------------------------------------------------------------------------
 *  何をするか:
 *    公開中のデモに実際にログインし、画面を順に操作しながら
 *    1秒あたり約10コマで撮影して、動画（MP4）にします。
 *    静止画を並べた紙芝居ではなく、本当に触っている様子が残ります。
 *
 *  撮るデモの一覧は tools/demo-video-targets.mjs にあります。
 *
 *  必要なもの:
 *    ・Google Chrome（この端末に入っているものを使います）
 *    ・puppeteer-core（作業用の一時フォルダに入れます。サイトのフォルダは汚しません）
 *    ・ffmpeg / cwebp（動画と表紙画像の変換に使います）
 *
 *  使い方:
 *    mkdir -p /tmp/tj-video && cd /tmp/tj-video && npm i puppeteer-core@24
 *    node ~/Desktop/ホームページ/tools/record-demo-video.mjs            # 一覧すべて
 *    node ~/Desktop/ホームページ/tools/record-demo-video.mjs demo-promox # 1つだけ
 *
 *  安全のための決まり:
 *    ・デモの画面を見て操作するだけで、データは作らない・消さない
 *    ・ログインに使うのは、デモ画面に表示されている体験用のアカウントだけ
 *    ・撮ったコマは一時フォルダに置き、最後に動画と表紙だけを取り出す
 *    ・1つが失敗しても、残りの撮影は続ける
 * ============================================================================
 */

import { mkdirSync, existsSync, rmSync, readdirSync, statSync, writeFileSync, readFileSync, copyFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import process from 'node:process';
import { targets, byId } from './demo-video-targets.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const WORKDIR = process.env.TJ_VIDEO_DIR || '/tmp/tj-video';
const OUT_VIDEO = join(ROOT, 'assets', 'videos');
const OUT_POSTER = join(ROOT, 'assets', 'images', 'demo');
const W = 1280, H = 800;
const TICK = 100;            /* 1コマごとの間隔。100 で 1秒あたり約10コマ */

const modPath = join(WORKDIR, 'node_modules', 'puppeteer-core', 'lib', 'esm', 'puppeteer', 'puppeteer-core.js');
if (!existsSync(modPath)) {
  console.log(`  ブラウザを動かす道具が見つかりません: ${modPath}`);
  console.log(`  先に次を実行してください:\n    mkdir -p ${WORKDIR} && cd ${WORKDIR} && npm i puppeteer-core@24`);
  process.exit(1);
}
const { default: puppeteer } = await import(pathToFileURL(modPath).href);

const only = process.argv.slice(2).filter((a) => !a.startsWith('-'));
const list = only.length ? only.map(byId).filter(Boolean) : targets;
if (!list.length) { console.log('  撮る対象がありません。'); process.exit(1); }

mkdirSync(OUT_VIDEO, { recursive: true });
mkdirSync(OUT_POSTER, { recursive: true });

const results = [];

for (const t of list) {
  console.log(`\n━━ ${t.label}（${t.id}）`);
  const frames = join(WORKDIR, 'frames-' + t.id);
  if (existsSync(frames)) rmSync(frames, { recursive: true, force: true });
  mkdirSync(frames, { recursive: true });

  let n = 0, page, browser;
  const shot = async () => { n += 1; await page.screenshot({ path: join(frames, String(n).padStart(4, '0') + '.png') }); };
  const hold = async (ms, label = '') => {
    const end = Date.now() + ms;
    while (Date.now() < end) { await shot(); await new Promise((r) => setTimeout(r, TICK)); }
    if (label) console.log(`    ${label}（${n}コマ）`);
  };
  const scrollDown = async (px, ms) => {
    const steps = Math.max(1, Math.round(ms / TICK));
    for (let i = 0; i < steps; i++) {
      await page.evaluate((d) => window.scrollBy(0, d), px / steps);
      await shot(); await new Promise((r) => setTimeout(r, TICK));
    }
  };
  /* 文字で要素を探して押す。見つからなければ飛ばす（止めない） */
  const clickByText = async (text, settle = 1400) => {
    const ok = await page.evaluate((tx) => {
      const els = [...document.querySelectorAll('a,button,[role="button"],li,div,span')]
        .filter((e) => e.offsetParent && e.textContent.replace(/\s+/g, ' ').trim().startsWith(tx));
      if (!els.length) return false;
      const e = els[els.length - 1];
      e.scrollIntoView({ block: 'center' });
      e.click();
      return true;
    }, text);
    if (!ok) { console.log(`    「${text}」が見つからず飛ばしました`); return false; }
    await hold(settle);
    return true;
  };

  try {
    browser = await puppeteer.launch({
      executablePath: CHROME, headless: 'new',
      defaultViewport: { width: W, height: H, deviceScaleFactor: 1 },
      args: ['--hide-scrollbars', '--force-color-profile=srgb', '--font-render-hinting=none']
    });
    page = await browser.newPage();
    await page.setViewport({ width: W, height: H, deviceScaleFactor: 1 });

    await page.goto(t.url, { waitUntil: 'networkidle2', timeout: 60000 });
    await hold(1200, 'ログイン画面');
    await clickByText(t.role, 900);
    await clickByText('ログイン', 3000);
    await hold(1400, '最初の画面');

    await scrollDown(700, 1600);
    await hold(600);
    await scrollDown(700, 1600);
    await hold(800, '下まで見せる');
    await page.evaluate(() => window.scrollTo({ top: 0 }));
    await hold(500);

    for (const st of t.steps) {
      if (!(await clickByText(st.label, st.wait))) continue;
      /* 月を選ぶ欄があるときは、撮影した日の月へ切り替える。
         固定の月を選ぶと、時が経つほど古い画面を見せることになるため。 */
      if (st.pickMonth) {
        const tsuki = new Date().getMonth() + 1; // 撮影した日の月を選ぶ（固定の月にすると、時が経つほど古い画面に見えるため）
        const changed = await page.evaluate((m) => {
          const kata = new RegExp('^(' + m + '|0?' + m + ')月?$');
          for (const s of document.querySelectorAll('select')) {
            const o = [...s.options].find((x) => kata.test(x.textContent.trim()));
            if (o) { s.value = o.value; s.dispatchEvent(new Event('change', { bubbles: true })); return o.textContent.trim(); }
          }
          return null;
        }, tsuki);
        if (changed) { console.log(`    月を「${changed}」に切り替え`); await hold(2200, '数字が入る'); }
      }
      await scrollDown(520, 1200);
      await hold(600, st.label);
      await page.evaluate(() => window.scrollTo({ top: 0 }));
      await hold(400);
    }
    await hold(1000, '撮影おわり');
  } catch (e) {
    console.log(`    途中で止まりました: ${e.message}`);
  } finally {
    if (browser) await browser.close();
  }

  const got = readdirSync(frames).filter((f) => f.endsWith('.png')).length;
  if (got < 60) {
    console.log(`    ★コマが ${got} 枚しかありません。動画にしません。`);
    results.push({ ...t, ok: false, reason: `コマ ${got} 枚` });
    continue;
  }

  /* 動画にする。crf 30 は、文字が読めて容量も抑えられる値（実測で判断） */
  const mp4 = join(OUT_VIDEO, t.id + '.mp4');
  execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-framerate', '10',
    '-i', join(frames, '%04d.png'), '-vf', 'scale=1120:-2:flags=lanczos,format=yuv420p',
    '-c:v', 'libx264', '-preset', 'veryslow', '-crf', '30', '-profile:v', 'high',
    '-movflags', '+faststart', '-an', mp4]);

  /* 表紙の画像（動画を読み込む前に見えるもの）。中身が入っている後半から取る */
  const posterSrc = join(frames, String(Math.min(got, Math.round(got * 0.62))).padStart(4, '0') + '.png');
  const tmpJpg = join(WORKDIR, 'poster-' + t.id + '.jpg');
  execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', posterSrc,
    '-vf', 'scale=1120:-2:flags=lanczos', '-q:v', '3', tmpJpg]);
  const poster = join(OUT_POSTER, t.id + '-poster.webp');
  execFileSync('cwebp', ['-q', '82', '-quiet', tmpJpg, '-o', poster]);

  const kb = (p) => Math.round(statSync(p).size / 1024);
  console.log(`    動画 ${kb(mp4)}KB ／ 表紙 ${kb(poster)}KB ／ ${(got * TICK / 1000).toFixed(1)}秒`);
  results.push({ ...t, ok: true, frames: got, sec: +(got * TICK / 1000).toFixed(1), mp4KB: kb(mp4), posterKB: kb(poster) });
}

/* 差し込む側が使えるよう、一覧を書き出す。
   1本だけ撮り直したときに他の記録が消えないよう、既にある一覧へ混ぜ込む */
const toretaList = results.filter((r) => r.ok).map((r) => ({
  id: r.id, industry: r.industry, label: r.label, caption: r.caption, alt: r.alt,
  video: '/assets/videos/' + r.id + '.mp4',
  poster: '/assets/images/demo/' + r.id + '-poster.webp',
  sec: r.sec
}));
if (toretaList.length) {
  const listPath = join(__dirname, 'demo-videos.json');
  let manifest = [];
  if (existsSync(listPath)) {
    try { manifest = JSON.parse(readFileSync(listPath, 'utf8')); } catch { manifest = []; }
    if (!Array.isArray(manifest)) manifest = [];
  }
  for (const sin of toretaList) {
    const i = manifest.findIndex((m) => m.id === sin.id);
    if (i >= 0) manifest[i] = sin; else manifest.push(sin);
  }
  writeFileSync(listPath, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
  console.log(`\n  一覧を書き出しました: tools/demo-videos.json（今回 ${toretaList.length}本／全 ${manifest.length}本）`);
}

const ng = results.filter((r) => !r.ok);
if (ng.length) {
  console.log('\n  撮れなかったもの:');
  ng.forEach((r) => console.log(`    ・${r.label}（${r.reason}）`));
}
