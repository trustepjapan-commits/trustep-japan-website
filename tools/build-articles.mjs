/**
 * ============================================================================
 *  TRUSTEP JAPAN - 業種別お役立ち記事の生成スクリプト
 *  (tools/build-articles.mjs)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 *  当社のテンプレート等に相当する部分の権利は当社に留保されます。
 * ----------------------------------------------------------------------------
 *  使い方:
 *    cd ~/Desktop/ホームページ && node tools/build-articles.mjs
 *
 *  何をするか:
 *    tools/article-data/*.json を読み、blog/<日付>-<slug>.html を書き出す。
 *    各記事の末尾から、対応する業種ページ（/industries/<業種>.html）へ誘導する。
 *    あわせて blog.html の一覧用カードと feed.xml の項目、sitemap 用の行を
 *    tools/articles-snippets/ に出力する（貼り付けて使える形）。
 *
 *  記事を増やしたいとき:
 *    tools/article-data/ に同じ形の JSON を足して、もう一度実行する。
 *
 *  ★★ すでに公開した記事を作り直さないこと（2026-11-22 に実際に壊した） ★★
 *    このスクリプトは、記事の下にある「相談フォーム」と
 *    画面下に出る「追従ボタン」を作らない。
 *    あれらは別の道具（tools/inject-cta.mjs）が、作ったあとに入れている。
 *    そのため公開済みの記事をもう一度作り直すと、
 *    問い合わせの入口が丸ごと消える。
 *    実際に 2026-11-22、11月20日の3記事でフォームと追従ボタンが消え、
 *    控えから戻した。
 *
 *    ・新しく書いた記事だけを出すこと（--only で指定する）
 *    ・出したあとに tools/inject-cta.mjs を必ず実行すること
 *    ・公開済みの記事に何かを足したいときは、
 *      作り直すのではなく、足す道具を作ること
 *      （例: tools/add-ga4.mjs は計測の行だけを足す）
 *
 *  ★★ やむをえず作り直したら、このあと必ず流すこと（2026-12-01 に実測） ★★
 *    記事データに入っていないものは、作り直すと全部消えます。
 *    2026-12-01 に 2026-11-22-ai-bansou-shien-toha を作り直したとき、
 *    下の①②が実際に消えました。気づいたのは数えて比べたからです。
 *      ① node tools/inject-cta.mjs        相談フォームと追従ボタン
 *      ② node tools/add-article-oem.mjs   記事の下の「3つの関わり方」の案内
 *      ③ node tools/add-tsa-tag.mjs       計測の印
 *      ④ node tools/add-section.mjs       あとから足した節（事例など）
 *      ⑤ node tools/faq-sync-data.mjs     ※これは作り直す「前」に流す。
 *         画面だけ直した一問一答を記事データへ戻す。飛ばすと、
 *         載せた金額や足した問が古いものに戻ります。
 *    作り直す前に、下を数えて控えておくと取りこぼしません。
 *      lead-form / tj-sticky / partner-invite-v3 / 計測の印 /
 *      "@type":"Question" の数 / <table の数
 * ============================================================================
 */

import { readFileSync, writeFileSync, readdirSync, mkdirSync, existsSync } from 'node:fs';
import { collectTitles, checkTitle, shouldStop } from './title-dup.mjs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const DATA_DIR = join(__dirname, 'article-data');
const OUT_DIR = join(ROOT, 'blog');
const SNIP_DIR = join(__dirname, 'articles-snippets');
const SITE = 'https://trustep-japan.co.jp';

/** 公開日。全記事で同じ日付を使う（実際に公開する日を入れる）
 *  ★2026-11-07 追加：実行するときに指定できるようにした。
 *     node tools/build-articles.mjs --date 2026-11-07 --only slug1,slug2
 *     日付を指定しないとこれまでどおり。--only を指定すると、
 *     その記事だけを書き出す（ほかの記事に触れない）。
 *     記事を足すたびに過去の12本まで書き直すと、
 *     別の作業で直した内容を巻き戻してしまうため。 */
/*  ★2026-12-01 修正：--only=slug の書き方（＝でつなぐ形）が無視されていた。
 *    無視されると --only が空になり、記事を全部作り直します。
 *    作り直すと、相談フォーム・追従ボタン・OEMのご案内が全部消えます
 *    （上の注意書きのとおり、2026-11-22 に実際に消えました）。
 *    気づけたのは、たまたま題名のかぶりの点検が止めてくれたからです。
 *    そこで、空白でつなぐ形と＝でつなぐ形の両方を受け取るようにしました。 */
const argOf = (name) => {
  const eq = process.argv.find((a) => a.startsWith('--' + name + '='));
  if (eq) return eq.slice(name.length + 3);
  const i = process.argv.indexOf('--' + name);
  return i >= 0 ? process.argv[i + 1] : null;
};
const PUB_DATE = argOf('date') || '2026-10-27';
const PUB_DATE_DOT = PUB_DATE.replace(/-/g, '.');
/* 記事データに "updated": "2026-12-27" と書くと、その日を「更新日」として出す。
   書かなければ公開日のまま（これまでと同じ動き）。
   なぜ要るか: 公開済みの記事に中身を足しても、更新した日がどこにも出ないため、
   検索側からは「2026-12-01 に書いたきり」に見えてしまっていた。
   公開日そのものは動かさない。動かすと、一覧の並びと記事のファイル名が食い違う。 */
const UPDATED = (d) => (typeof d.updated === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d.updated) ? d.updated : PUB_DATE);
const WEEKDAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date(PUB_DATE + 'T09:00:00+09:00').getUTCDay()];
const MONTH = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][+PUB_DATE.slice(5, 7) - 1];
const PUB_RFC822 = `${WEEKDAY}, ${PUB_DATE.slice(8)} ${MONTH} ${PUB_DATE.slice(0, 4)} 09:00:00 +0900`;
const ONLY = (argOf('only') || '').split(',').map((x) => x.trim()).filter(Boolean);

/** 業種ページの表示名（記事末尾の誘導に使う） */
const INDUSTRY_LABEL = {
  construction: '建設・工事業',
  manufacturing: '製造・加工業',
  wholesale: '卸売・商社',
  retail: '小売・EC',
  logistics: '運送・物流業',
  realestate: '不動産・賃貸管理',
  medical: '医療・クリニック',
  'nursing-care': '介護・福祉',
  professional: '士業・会計事務所',
  staffing: '人材・派遣・SES',
  'food-hospitality': '飲食・宿泊',
  maintenance: '設備・保守点検業'
};

/* ------------------------------------------------------------------------- *
 *  小道具
 * ------------------------------------------------------------------------- */
const esc = (s) => String(s ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;');

/** 本文用：エスケープしたうえで **強調** だけ <strong> に変える。
 *  ★2026-11-22 追加：[見せる文字](行き先) をリンクに変える書き方を足した。
 *    なぜ必要か：
 *      業種別の記事が12本あるのに、そこへ入る記事が無かった。
 *      本文から他の記事へつなげないと、入口の記事が作れない。
 *      （自動で出る「関連記事」は3本で、こちらが選べない）
 *    安全のための決まり：
 *      ・先に esc() を通してから置き換える。< > " ' はこの時点で
 *      　すでに文字に変わっているので、行き先には入らない。
 *      ・行き先に使えるのは、英数字と . _ - / # ? = & ; : だけ。
 *      ・この書き方を使っている記事が1本も無いことを確認してから足した
 *      　（既存の記事の出来上がりは変わらない）。 */
const rich = (s) => esc(s)
  .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
  .replace(/\[([^\]]+)\]\(([A-Za-z0-9._\-/#?=&;:]+)\)/g, '<a href="$2">$1</a>');

/** 相談ボックスの見出し用：改行の指定（<br>）だけは、そのまま改行として出す。
 *  ★2026-11-22 修正：
 *    ここを esc() だけで通していたため、データに書いた <br> が
 *    画面に「&lt;br&gt;」という文字のまま出ていた。
 *    代理店の記事など、cta を持つ記事11本で実際に出ていた
 *    （例：「紹介のかたちと条件について、<br>まずは45分お話しします。」）。
 *    行き先が決まっていない記事（cta が無い側）では、
 *    もともと <br> をそのまま書いていたため、同じ扱いに揃えた。
 *    ★公開済みの記事は作り直すとフォームと追従ボタンが消えるため、
 *    　tools/fix-cta-br.mjs で、その箇所だけを直してある。 */
const escBr = (s) => esc(s).replace(/&lt;br\s*\/?&gt;/g, '<br>');

const jsonld = (obj) => JSON.stringify(obj, null, 0).replace(/</g, '\\u003c');

/* ---------------------------------------------------------------------------
 * 節の中に置く表（2026-11-28 追加）
 *
 * なぜ要るか:
 *   Googleの「AIによる概要」やChatGPTの回答は、比べる表と数字の表を
 *   そのまま引用しやすい。サイト全体の点検で「表がある」が173本中140本で
 *   不足しており、AI向けの点数が47%にとどまる最大の原因になっていた。
 *   これまで記事データに表を書く場所そのものが無かった。
 *
 * 記事データでの書き方（sections の中に table を足す。無くてもよい）:
 *   "table": {
 *     "caption": "社外顧問と社外取締役の違い",
 *     "head": ["", "社外顧問", "社外取締役"],
 *     "rows": [
 *       ["登記", "不要", "必要"],
 *       ["法的責任", "負わない", "負う"]
 *     ]
 *   }
 *
 * 決まり:
 *   ・各行の1つめは項目名として th にする（読み上げでも列と行が対応する）
 *   ・画面が狭いときは列名が消えるので、各マスに列名を持たせておく
 *   ・行の列数が head と合わないものは、作る前に止めて知らせる
 * ------------------------------------------------------------------------- */
function tableHtml(t) {
  if (!t || !Array.isArray(t.rows) || !t.rows.length) return '';
  const head = Array.isArray(t.head) ? t.head : [];

  if (head.length) {
    const bad = t.rows.findIndex((r) => !Array.isArray(r) || r.length !== head.length);
    if (bad >= 0) {
      throw new Error(
        `表の列数が合いません（${bad + 1}行目は${t.rows[bad] ? t.rows[bad].length : 0}列、` +
        `見出しは${head.length}列）: ${t.caption || '(表題なし)'}`
      );
    }
  }

  const thead = head.length
    ? `  <thead><tr>${head.map((h) => `<th scope="col">${rich(h)}</th>`).join('')}</tr></thead>\n`
    : '';

  const tbody = t.rows.map((r) => {
    const cells = r.map((c, i) =>
      i === 0
        ? `<th scope="row">${rich(c)}</th>`
        : `<td${head[i] ? ` data-th="${esc(head[i])}"` : ''}>${rich(c)}</td>`
    ).join('');
    return `    <tr>${cells}</tr>`;
  }).join('\n');

  return `<div class="tbl-wrap">
<table>
${t.caption ? `  <caption>${rich(t.caption)}</caption>\n` : ''}${thead}  <tbody>
${tbody}
  </tbody>
</table>
</div>`;
}

/* ------------------------------------------------------------------------- *
 *  読み込み
 * ------------------------------------------------------------------------- */
if (!existsSync(DATA_DIR)) {
  console.error('  記事データのフォルダがありません: tools/article-data/');
  process.exit(1);
}
const files = readdirSync(DATA_DIR).filter((f) => f.endsWith('.json')).sort();
if (!files.length) {
  console.error('  記事データが1件もありません。');
  process.exit(1);
}
const all = files.map((f) => JSON.parse(readFileSync(join(DATA_DIR, f), 'utf8')));
/* --only で指定されたものだけを書き出す。
   関連記事の候補には全部を使うので、読み込み自体は全件行う。 */
const targets = ONLY.length ? all.filter((d) => ONLY.includes(d.slug)) : all;

/* ★2026-11-11 修正：関連記事のリンクを、実在するファイルに向ける。
   以前は「今回の公開日 + slug」で決め打ちしていたため、
   --only で一部だけ書き出すと、別の日に出した記事へのリンクが
   すべて存在しないファイルを指していた（11/11 の5本で15本分が空振りしていた）。
   いま blog/ に置いてある記事の日付を拾って、そちらへ向ける。 */
const BUILT = existsSync(OUT_DIR)
  ? readdirSync(OUT_DIR).filter((f) => /^\d{4}-\d{2}-\d{2}-.+\.html$/.test(f)).sort()
  : [];
const relFile = (slug) => {
  /* 今回いっしょに書き出すものは、今回の公開日で出る */
  if (targets.some((t) => t.slug === slug)) return `${PUB_DATE}-${slug}.html`;
  const hit = BUILT.filter((f) => f.slice(11) === slug + '.html');
  return hit.length ? hit[hit.length - 1] : null;
};

if (ONLY.length && targets.length !== ONLY.length) {
  console.error('  --only に指定した記事が見つかりません: ' +
    ONLY.filter((x) => !all.some((d) => d.slug === x)).join(', '));
  process.exit(1);
}

/* ------------------------------------------------------------------------- *
 *  書き出す前の点検：検索結果に出る説明文の長さ
 * ----------------------------------------------------------------------------
 *  ★なぜ止めるか（2026-11-23 追加）
 *    説明文（seo_description）は、検索結果でページの題名の下に出る文章です。
 *    長すぎると途中で「…」と切られ、いちばん伝えたいことが読まれません。
 *    実際に、11月23日の時点で4本が上限を超えていました（最長210字）。
 *    一度公開すると気づけないまま増え続けるので、書き出す前に止めます。
 *
 *  ★上限を160字にした理由
 *    パソコンの検索結果で表示されるのが、おおよそこのあたりまでです。
 *    サイト全体を調べる tools/check-site.mjs も同じ160字で見ています。
 *    数えるのは文字数です（日本語は1文字を1と数えます）。
 *
 *  ★下限を80字にした理由
 *    短すぎると、検索会社が説明文を使わず、本文から勝手に抜き出します。
 *    そうなると、何のページか伝わらない文が出ることがあります。
 *
 *  ★止まったときの直し方
 *    tools/article-data/<記事>.json の seo_description を書き直してください。
 *    何字減らせばよいかは、下の一覧に出します。
 * ------------------------------------------------------------------------- */
const DESC_MAX = 160;
const DESC_MIN = 80;
const descProblems = [];
for (const d of targets) {
  const desc = (d.seo_description || '').trim();
  if (!desc) {
    descProblems.push(`${d.slug}: 説明文（seo_description）がありません`);
  } else if (desc.length > DESC_MAX) {
    descProblems.push(
      `${d.slug}: 説明文が ${desc.length}字です。${desc.length - DESC_MAX}字 減らしてください（上限${DESC_MAX}字）\n` +
      `      いまの文: ${desc.slice(0, DESC_MAX)}［ここから先は検索結果で切られます］${desc.slice(DESC_MAX)}`
    );
  } else if (desc.length < DESC_MIN) {
    descProblems.push(
      `${d.slug}: 説明文が ${desc.length}字です。あと ${DESC_MIN - desc.length}字 足してください（下限${DESC_MIN}字）`
    );
  }
}
if (descProblems.length) {
  console.error('');
  console.error('  ★説明文の点検で問題が見つかりました。記事を書き出していません:');
  descProblems.forEach((p) => console.error(`    ・${p}`));
  console.error('');
  console.error(`  直す場所: tools/article-data/<記事>.json の seo_description`);
  console.error('');
  process.exit(1);
}

/* ------------------------------------------------------------------------- *
 *  題名のかぶりの点検（2026-11-30 追加）
 *  ★なぜ要るか
 *    2026-11-28 に、「社外取締役」を題名に持つ記事が6本、「仕組み化」が2本あり、
 *    検索会社がどれを出すか決めかねて、表示はあるのにクリック0になっていました。
 *    記事が118本あると、書く前に気づけません。だからここで止めます。
 *  ★どうしても出したいときは --allow-dup を付けてください。
 * ------------------------------------------------------------------------- */
if (!process.argv.includes('--allow-dup')) {
  const published = collectTitles();
  const dupProblems = [];
  for (const d of targets) {
    const t = d.seo_title || d.title || '';
    if (!t) continue;
    const hits = checkTitle(t, published, { self: `blog/${PUB_DATE}-${d.slug}.html`, selfSlug: d.slug });
    if (shouldStop(hits)) {
      const worst = hits.filter((h) => h.pages.length >= 2).slice(0, 2);
      dupProblems.push({ slug: d.slug, title: t, worst });
    }
  }
  if (dupProblems.length) {
    console.error('');
    console.error('  ★題名が、すでにある記事とかぶっています。記事を書き出していません:');
    for (const p of dupProblems) {
      console.error('');
      console.error(`    ・${p.slug}`);
      console.error(`      ${p.title}`);
      for (const h of p.worst) {
        console.error(`      「${h.term}」は、すでに ${h.pages.length}本の題名に入っています:`);
        for (const x of h.pages.slice(0, 4)) console.error(`          - ${x.file}`);
      }
    }
    console.error('');
    console.error('  同じ語を題名に持つ記事が増えると、検索会社がどれを出すか決めかね、');
    console.error('  すでにある記事の邪魔をします（表示はあるのにクリックが0になります）。');
    console.error('');
    console.error('  どちらかにしてください:');
    console.error('    ① この記事の題名から、その語を外す（本文にある別の言葉に替える）');
    console.error('    ② すでにある記事のほうから外し、この記事を本命にする');
    console.error('    ③ 承知のうえで出す場合は  node tools/build-articles.mjs --allow-dup');
    console.error('');
    process.exit(1);
  }
}

/* ------------------------------------------------------------------------- *
 *  言葉の定義と手順の点検（2026-12-01 追加）
 *  ★なぜ要るか
 *    定義や手順の記しは、AIが答えを作るときにそのまま抜き出して使います。
 *    だからこそ、本文に書いていないことを記してしまうと、
 *    引用された先に中身が無く、読んだ方はすぐ離れます。逆効果です。
 *    ここで、定義した言葉と手順の名前が、本文のどこかに実際に出ているかを
 *    確かめます。1つでも出ていなければ、1本も書き出しません。
 * ------------------------------------------------------------------------- */
const ldProblems = [];
for (const d of targets) {
  const bodyText = [
    d.title, d.title_sub, d.excerpt,
    ...(d.conclusion || []),
    ...(d.sections || []).flatMap((s) => [
      s.h2,
      ...(s.paragraphs || []),
      ...(s.list || []),
      ...((s.table && s.table.rows) ? s.table.rows.flat() : [])
    ]),
    ...(d.faqs || []).flatMap((f) => [f.q, f.a])
  ].join('\n');
  /* ★2026-12-04 追加：使えない書き方があったら、その場で止める。
       それまでは、区画（section）に知らない名前の欄を書いても、
       何も言われないまま黙って捨てられていました。
       実際に paragraphs_after と書いて、一文がまるごと消えました。
       書いた本人は書けたつもりでいるため、公開するまで気づけません。 */
  const SECTION_KEYS = ['h2', 'paragraphs', 'list', 'table'];
  for (const s of d.sections || []) {
    for (const k of Object.keys(s)) {
      if (k.startsWith('_')) continue; /* 覚え書きは自由に書いてよい */
      if (!SECTION_KEYS.includes(k)) {
        ldProblems.push(
          `${d.slug}: 区画に「${k}」という欄がありますが、この書き方は使えません（使えるのは ${SECTION_KEYS.join(' / ')} です）。このままだと中身が消えます`
        );
      }
    }
  }
  for (const t of d.defined_terms || []) {
    if (!t.term || !t.definition) {
      ldProblems.push(`${d.slug}: 言葉の定義に term か definition がありません`);
    } else if (!bodyText.includes(t.term)) {
      ldProblems.push(`${d.slug}: 「${t.term}」を定義していますが、本文のどこにも出てきません`);
    }
  }
  if (d.howto) {
    if (!d.howto.name || !Array.isArray(d.howto.steps) || !d.howto.steps.length) {
      ldProblems.push(`${d.slug}: 手順（howto）に name か steps がありません`);
    } else {
      for (const s of d.howto.steps) {
        if (!s.name || !s.text) ldProblems.push(`${d.slug}: 手順の一つに name か text がありません`);
      }
    }
  }
}
if (ldProblems.length) {
  console.error('');
  console.error('  ★AI向けの記しの点検で問題が見つかりました。記事を書き出していません:');
  ldProblems.forEach((p) => console.error(`    ・${p}`));
  console.error('');
  console.error('  本文に書いていないことを、定義や手順として記さないでください。');
  console.error('  引用された先に中身が無いと、読んだ方はすぐ離れます。');
  console.error('');
  process.exit(1);
}

/* ------------------------------------------------------------------------- *
 *  記事1本のHTML
 * ------------------------------------------------------------------------- */
function buildArticle(d, others) {
  const fname = `${PUB_DATE}-${d.slug}.html`;
  const url = `${SITE}/blog/${fname}`;
  /* ★記事末尾の誘導先。
     業種の記事は業種ページへ。それ以外（代理店の募集など）は
     data の cta で行き先を指定する（2026-11-07 追加）。 */
  const indLabel = d.cta ? d.cta.label : (INDUSTRY_LABEL[d.industry_slug] || d.industry_name);
  const indUrl = d.cta ? d.cta.url : `../industries/${d.industry_slug}.html`;
  const ctaTop = d.cta ? d.cta.top : null;
  const ctaBottom = d.cta ? d.cta.bottom : null;

  /* 同じ業種以外から3本を関連記事にする（無ければ先頭から埋める） */
  const rel = [
    ...others.filter((o) => o.industry_slug !== d.industry_slug),
    ...others
  ].filter((o, i, a) => a.findIndex((x) => x.slug === o.slug) === i)
    .filter((o) => relFile(o.slug))  /* まだ出していない記事は関連に載せない */
    .slice(0, 3);

  const ld = [
    {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: d.title + (d.title_sub ? `｜${d.title_sub}` : ''),
      description: d.seo_description,
      image: `${SITE}/assets/images/og-image.png`,
      datePublished: PUB_DATE,
      dateModified: UPDATED(d),
      inLanguage: 'ja',
      mainEntityOfPage: { '@type': 'WebPage', '@id': url },
      /* ★著者は個人ではなく会社にする（2026-11-11 御社のご指示）。
         個人名が前に出ると、一人の会社だと受け取られるため。 */
      author: { '@type': 'Organization', name: 'TRUSTEP JAPAN株式会社', url: SITE },
      publisher: {
        '@type': 'Organization',
        name: 'TRUSTEP JAPAN株式会社',
        logo: { '@type': 'ImageObject', url: `${SITE}/assets/trustep-logo-white.png` }
      },
      keywords: (d.keywords || []).join(',')
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: (d.faqs || []).map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a }
      }))
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'ホーム', item: `${SITE}/` },
        { '@type': 'ListItem', position: 2, name: 'ブログ', item: `${SITE}/blog.html` },
        { '@type': 'ListItem', position: 3, name: d.title, item: url }
      ]
    }
  ];

  /* ------------------------------------------------------------------ *
   *  AIの答えに出るための、言葉の定義と手順の記し（2026-12-01 追加）
   * ------------------------------------------------------------------ *
   *  ★なぜ足すか
   *    ChatGPT や Google の「AIによる概要」は、
   *    「〇〇とは、……です」という言い切りの一文と、
   *    「①→②→③」という手順を、そのまま抜き出して答えに使います。
   *    本文に書いてあっても、どれが定義でどれが手順かを
   *    機械が見分けられないと、拾われにくくなります。
   *    記しを付けると、そこが定義・そこが手順だと分かります。
   *
   *  ★書いてあることしか記さないこと
   *    本文に無いことを定義に書くと、引用されても中身が無く、
   *    読んだ方はすぐ離れます。かえって損をします。
   *    そのため下の点検で、定義した言葉が本文に出ているかを確かめ、
   *    出ていなければ、その記事を書き出さずに止めます。
   *
   *  ★どちらも、記事データに書いたときだけ出ます。
   *    書いていない記事（これまでの117本）は、何も変わりません。
   * ------------------------------------------------------------------ */
  if (Array.isArray(d.defined_terms) && d.defined_terms.length) {
    ld.push({
      '@context': 'https://schema.org',
      '@type': 'DefinedTermSet',
      name: d.title,
      hasDefinedTerm: d.defined_terms.map((t) => ({
        '@type': 'DefinedTerm',
        name: t.term,
        description: t.definition,
        inDefinedTermSet: url
      }))
    });
  }
  if (d.howto && Array.isArray(d.howto.steps) && d.howto.steps.length) {
    ld.push({
      '@context': 'https://schema.org',
      '@type': 'HowTo',
      name: d.howto.name,
      description: d.howto.description,
      step: d.howto.steps.map((s, i) => ({
        '@type': 'HowToStep',
        position: i + 1,
        name: s.name,
        text: s.text
      }))
    });
  }

  /* 本文の節。真ん中あたりに1回だけ途中CTAを挟む */
  const secs = d.sections || [];
  const midAt = Math.min(2, Math.max(1, secs.length - 2));

  const sectionsHtml = secs.map((s, i) => {
    const body = [
      `<h2>${i + 1}. ${esc(s.h2)}</h2>`,
      ...(s.paragraphs || []).map((p) => `<p>${rich(p)}</p>`),
      (s.list && s.list.length)
        ? `<ul>\n${s.list.map((li) => `  <li>${rich(li)}</li>`).join('\n')}\n</ul>`
        : '',
      tableHtml(s.table)
    ].filter(Boolean).join('\n');

    const midCta = (i === midAt) ? `

<div class="cta-card">
  <div class="cta-card-kicker">${esc(ctaTop ? ctaTop.kicker : indLabel + 'の業務システム')}</div>
  <div class="cta-card-title">${ctaTop ? escBr(ctaTop.title) : esc(indLabel) + '向けに、<br>どんなものを作っているかをまとめました。'}</div>
  <div class="cta-card-sub">よく伺う困りごと、作っているシステムの例、関わる制度、よくあるご質問を1ページにまとめています。ご相談・お見積り・デモ画面のご提示まで無料です。</div>
  <a href="${indUrl}" class="cta-card-btn">${esc(ctaTop ? ctaTop.btn : indLabel + 'の業務システム開発を見る')} <span>&rarr;</span></a>
</div>` : '';

    return body + midCta;
  }).join('\n\n');

  const faqHtml = (d.faqs || []).map((f) =>
    `<details class="qa"><summary>${esc(f.q)}</summary><p>${rich(f.a)}</p></details>`
  ).join('\n');

  const relHtml = rel.map((o) =>
    `    <a href="${esc(relFile(o.slug))}" class="related-card">
      <span class="related-cat cat-ai">AI / DX</span>
      <div class="related-title">${esc(o.title)}${o.title_sub ? '｜' + esc(o.title_sub) : ''}</div>
    </a>`
  ).join('\n');

  return `<!doctype html>
<html lang="ja">
<head>
<!-- Googleアナリティクス(GA4)。この記事を何人が読んだかを数えるために入れている。
     ★消さないこと。消すと、この記事の読者が1人も数えられなくなる。
     　2026-11-22 に、ここから作った11記事で抜けていたことが分かり、入れた。
     ★測定IDは他のページと同じもの（index.html と揃えてある）。 -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-EX5Q21DV8S"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'G-EX5Q21DV8S');
</script>

<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(d.seo_title)}</title>
<meta name="description" content="${esc(d.seo_description)}">
<meta name="keywords" content="${esc((d.keywords || []).join(','))}">
<meta name="theme-color" content="#0a1428">
<meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large">
<link rel="canonical" href="${url}">
<link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='12' fill='%231a2f5e'/%3E%3Cpath d='M14 20h36v7H36v24h-8V27H14z' fill='%23b8963e'/%3E%3C/svg%3E">

<meta property="og:type" content="article">
<meta property="og:title" content="${esc(d.title)}${d.title_sub ? '｜' + esc(d.title_sub) : ''}">
<meta property="og:description" content="${esc(d.seo_description)}">
<meta property="og:url" content="${url}">
<meta property="og:locale" content="ja_JP">
<meta property="og:site_name" content="TRUSTEP JAPAN">
<meta property="og:image" content="${SITE}/assets/images/og-image.png">
<meta property="article:published_time" content="${PUB_DATE}T09:00:00+09:00">
<meta name="twitter:card" content="summary_large_image">

<script type="application/ld+json">${jsonld(ld)}</script>

<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Noto+Sans+JP:wght@300;400;500;700&family=Noto+Serif+JP:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400&display=swap" rel="stylesheet">
<link rel="stylesheet" href="../assets/css/site.css">
<link rel="stylesheet" href="_blog-article.css">
<style>
.qa{margin:14px 0;border:1px solid rgba(184,150,62,.35);border-radius:12px;padding:4px 18px}
.qa summary{cursor:pointer;font-weight:700;padding:12px 0;list-style:none}
.qa summary::before{content:"Q. ";color:var(--gold-a)}
.qa p{margin:0 0 14px}
.cta-card .cta-card-sub{font-size:13.5px;opacity:.85;margin:-4px 0 14px;line-height:1.7}
.article-body p{overflow-wrap:anywhere}
.article-body ul{margin:16px 0 22px;padding-left:22px}
.article-body ul li{margin:8px 0;line-height:1.9}
</style>
<link rel="alternate" type="application/rss+xml" title="TRUSTEP JAPAN ブログ" href="${SITE}/feed.xml">
<link rel="apple-touch-icon" href="/assets/images/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
</head>

<body class="noise">
<div class="bg-layer"></div><div class="bg-grid"></div><div class="scroll-progress"></div>

<header class="site-header">
  <div class="inner">
    <a href="../index.html" class="site-logo"><img src="../assets/trustep-logo-white.png" alt="TRUSTEP JAPAN"></a>
    <nav class="site-nav">
      <a class="nav-item" href="../about.html">About</a>
      <a class="nav-item" href="../services.html">Services</a>
      <a class="nav-item" href="../case-studies.html">Cases</a>
      <a class="nav-item" href="../news.html">News</a>
      <a class="nav-item nav-active" href="../blog.html">Blog</a>
      <a class="nav-item" href="../recruit.html">Recruit</a>
      <a class="nav-item" href="../faq.html">FAQ</a>
      <a class="btn-header-cta magnetic" href="../contact.html">お問い合わせ →</a>
    </nav>
    <button class="menu-toggle" aria-label="メニュー"><span></span><span></span><span></span></button>
  </div>
</header>
<nav class="mobile-menu">
  <a href="../about.html">About <span class="arr">→</span></a>
  <a href="../services.html">Services <span class="arr">→</span></a>
  <a href="../case-studies.html">Cases <span class="arr">→</span></a>
  <a href="../news.html">News <span class="arr">→</span></a>
  <a href="../blog.html">Blog <span class="arr">→</span></a>
  <a href="../recruit.html">Recruit <span class="arr">→</span></a>
  <a href="../faq.html">FAQ <span class="arr">→</span></a>
  <a class="mobile-cta" href="../contact.html">お問い合わせ <span class="arr">→</span></a>
</nav>

<section class="article-hero">
  <div class="article-breadcrumb">
    <a href="../index.html">HOME</a> / <a href="../blog.html">BLOG</a> / AI・DX
  </div>
  <span class="article-cat-pill cat-ai">AI / DX</span>
  <h1 class="article-title">${esc(d.title)}${d.title_sub ? `<br><em>${esc(d.title_sub)}</em>` : ''}</h1>
  <div class="article-meta">
    <span><span class="dot">●</span> ${PUB_DATE_DOT}</span>${UPDATED(d) !== PUB_DATE ? `
    <span>更新：${UPDATED(d).replace(/-/g, '.')}</span>` : ''}
    <span>カテゴリ：AI・DX</span>
    <span>読了目安：約${esc(d.read_min || 8)}分</span>
    <span>筆者：TRUSTEP JAPAN株式会社</span>
  </div>
</section>

<div class="article-eyecatch">
  <div class="article-eyecatch-inner">
    <div class="article-eyecatch-text">${esc(d.eyecatch)}<br><span class="em">${esc(d.eyecatch_em)}</span></div>
  </div>
</div>

<article class="article-body">

<div class="callout">
  <div class="callout-title">📌 本記事の結論（先に要点）</div>
  <p>${(d.conclusion || []).map((c) => '・' + rich(c)).join('<br>')}</p>
</div>

${sectionsHtml}

<h2>よくある質問</h2>
${faqHtml}

<div class="cta-card">
  <div class="cta-card-kicker">${d.cta ? "45分の無料相談 受付中" : "45分の無料相談 受付中"}</div>
  <div class="cta-card-title">${ctaBottom ? escBr(ctaBottom.title) : esc(indLabel) + 'の業務について、<br>まずは45分お話を伺います。'}</div>
  <div class="cta-card-sub">社内にシステム開発のプロのエンジニアがいます。「何を作るべきか分からない」段階で構いません。全国オンライン対応。ご相談・お見積り・デモ画面のご提示まで無料で、その場でのご契約はお願いしません。</div>
  <a href="${ctaBottom ? ctaBottom.url : indUrl + '#contact'}" class="cta-card-btn">${esc(ctaBottom ? ctaBottom.btn : indLabel + 'の無料相談を申し込む')} <span>&rarr;</span></a>
</div>

<div class="share-bar">
  <span class="share-bar-label">Share</span>
  <a href="https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(d.title)}" target="_blank" rel="noopener">𝕏</a>
  <a href="https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}" target="_blank" rel="noopener">f</a>
  <a href="https://timeline.line.me/social-plugin/share?url=${encodeURIComponent(url)}" target="_blank" rel="noopener">LINE</a>
  <a href="javascript:navigator.clipboard?.writeText(location.href)">🔗</a>
</div>


</article>

<section class="related-posts">
  <h3 class="related-posts-title">— 関連記事 —</h3>
  <div class="related-grid">
${relHtml}
  </div>
</section>

<footer class="site-footer">
  <div class="inner">
    <div class="footer-grid">
      <div class="footer-brand"><img src="../assets/trustep-logo-white.png" alt="TRUSTEP JAPAN"><p>中小企業の経営課題を、本気で解決する。顧問・人材育成・次世代型FDE（システム開発と社内定着）・営業支援・補助金活用までを一気通貫で伴走する経営パートナーです。</p></div>
      <div class="footer-col"><h4>Sitemap</h4><ul><li><a href="../about.html">会社概要</a></li><li><a href="../services.html">サービス</a></li><li><a href="../industries/">業種から探す</a></li><li><a href="../case-studies.html">導入事例</a></li><li><a href="../news.html">ニュース</a></li><li><a href="../blog.html">ブログ</a></li><li><a href="../recruit.html">採用情報</a></li><li><a href="../faq.html">よくある質問</a></li><li><a href="../contact.html">お問い合わせ</a></li></ul></div>
      <div class="footer-col"><h4>Services</h4><ul><li><a href="../advisory-and-outside-director-consulting.html">顧問・社外取締役</a></li><li><a href="../claude-training-lp.html">AI研修・人材育成</a></li><li><a href="../fde-lp.html">業務システム開発</a></li><li><a href="../trust-forge-lp.html">TRUST FORGE</a></li><li><a href="../top-seller-advance-lp.html">Top Seller Advance</a></li><li><a href="../mitasu-consul.html">ミタス・コンサル</a></li></ul></div>
      <div class="footer-col"><h4>Contact</h4><div class="footer-contact-row"><span>TRUSTEP JAPAN株式会社</span><span>〒102-0074 東京都千代田区九段南 1-5-6<br>りそな九段ビル 5F</span><span>TEL <a href="tel:0368695250">03-6869-5250</a></span><span>FAX 03-4216-7051</span></div></div>
    </div>
    <div class="footer-bottom"><p>© <span data-year></span> TRUSTEP JAPAN Co., Ltd. All rights reserved.</p><div class="links"><a href="../privacy-policy.html">Privacy</a><a href="../terms.html">Terms</a><a href="../contact.html">Contact</a></div></div>
  </div>
</footer>

<script>document.querySelectorAll('[data-year]').forEach(e=>e.textContent=new Date().getFullYear());</script>

</body>
</html>
`;
}

/* ------------------------------------------------------------------------- *
 *  書き出し
 * ------------------------------------------------------------------------- */
if (!existsSync(SNIP_DIR)) mkdirSync(SNIP_DIR, { recursive: true });

/* ★2026-12-04 追加：すでにある記事を、違う日付で作り直すのを止める。
 *
 *   記事の住所は blog/<日付>-<slug>.html です。日付が変わると住所が変わり、
 *   前の住所は「見つかりません（404）」になります。
 *   検索会社が積み上げた評価は住所に付いているので、作り直すたびに捨てることになります。
 *
 *   2026-12-04 に Search Console で実際に起きていたことが分かりました。
 *     ・Googleに404として記録されているページ : 245本
 *     ・例 blog/2026-11-07-haken-teishokubi-kanri.html は404。
 *       同じ記事が blog/2026-10-27-haken-teishokubi-kanri.html として生きている。
 *   日付の部分だけが違い、中身は同じものでした。
 *
 *   どうしても新しい住所で出したいときは --new-url を付けてください。
 *   そのときは、古い住所から新しい住所への転送（.htaccess）を必ず足してください。
 */
const renameStop = [];
for (const d of targets) {
  const already = BUILT.filter((f) => f.endsWith(`-${d.slug}.html`));
  const sameDate = already.some((f) => f === `${PUB_DATE}-${d.slug}.html`);
  if (already.length && !sameDate) renameStop.push({ slug: d.slug, already });
}
if (renameStop.length && !process.argv.includes('--new-url')) {
  console.log('');
  console.log('  ★書き出しを止めました。記事の住所が変わってしまいます。');
  console.log('');
  for (const r of renameStop) {
    console.log(`    ${r.slug}`);
    console.log(`      いまある住所 : blog/${r.already.join(' / blog/')}`);
    console.log(`      作ろうとした住所 : blog/${PUB_DATE}-${r.slug}.html`);
  }
  console.log('');
  console.log('    このまま作ると、前の住所は「見つかりません」になります。');
  console.log('    検索会社が積み上げた評価は住所に付いているので、そこで捨てることになります。');
  console.log('');
  console.log('    直し方: --date= に、いまある住所と同じ日付を指定してください。');
  console.log('    どうしても新しい住所にするときは --new-url を付け、');
  console.log('    古い住所から新しい住所への転送を .htaccess に足してください。');
  console.log('');
  process.exit(1);
}

const cards = [];
const items = [];
const smLines = [];

for (const d of targets) {
  const others = all.filter((o) => o.slug !== d.slug);
  const fname = `${PUB_DATE}-${d.slug}.html`;
  writeFileSync(join(OUT_DIR, fname), buildArticle(d, others), 'utf8');
  console.log(`  ✓ blog/${fname}  (${d.industry_name})`);

  cards.push(`      <a class="post-card" data-cat="ai" href="blog/${fname}">
        <div class="post-card-thumb theme-ai">
          <div class="post-card-thumb-text">${esc(d.eyecatch)}<br><span class="em">${esc(d.eyecatch_em)}</span></div>
        </div>
        <div class="post-card-body">
          <div class="post-card-meta">
            <span class="post-card-cat cat-ai">AI / DX</span>
            <span class="post-card-date">${PUB_DATE_DOT}</span>
          </div>
          <h2 class="post-card-title">${esc(d.title)}${d.title_sub ? '｜' + esc(d.title_sub) : ''}</h2>
          <p class="post-card-excerpt">${esc(d.excerpt)}</p>
        </div>
      </a>`);

  items.push(`    <item>
      <title>${esc(d.title)}</title>
      <link>${SITE}/blog/${fname}</link>
      <guid isPermaLink="true">${SITE}/blog/${fname}</guid>
      <description>${esc(d.seo_description)}</description>
      <pubDate>${PUB_RFC822}</pubDate>
    </item>`);

  smLines.push(`  <url><loc>${SITE}/blog/${fname}</loc><lastmod>${PUB_DATE}</lastmod><changefreq>monthly</changefreq><priority>0.7</priority></url>`);
}

writeFileSync(join(SNIP_DIR, 'blog-cards.html'), cards.join('\n') + '\n', 'utf8');
writeFileSync(join(SNIP_DIR, 'feed-items.xml'), items.join('\n') + '\n', 'utf8');
writeFileSync(join(SNIP_DIR, 'sitemap-lines.txt'), smLines.join('\n') + '\n', 'utf8');

console.log(`\n  完了: 記事 ${targets.length} 本を書き出しました（データは全${all.length}本）`);
console.log(`  一覧用カード : tools/articles-snippets/blog-cards.html`);
console.log(`  RSS用の項目  : tools/articles-snippets/feed-items.xml`);
console.log(`  サイトマップ : tools/articles-snippets/sitemap-lines.txt`);
