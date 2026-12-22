/**
 * ============================================================================
 *  TRUSTEP JAPAN - 検索で1位を取りにいく言葉の台帳
 *  (tools/seo-targets.mjs)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 * ----------------------------------------------------------------------------
 *
 *  ★このファイルは何か
 *    「この言葉で検索されたとき、どのページを1位にしたいか」を1か所に書いた台帳です。
 *    tools/check-seo.mjs が、この台帳どおりに作られているかを公開のたびに確かめます。
 *    足りないところがあると、公開そのものを止めます。
 *
 *  ★なぜ必要か（2026-11-23）
 *    「AI OEM」「FDE OEM」という言葉が、サイトのどこにも1文字も書かれていませんでした。
 *    中身は合っているのに、言葉が無いので検索に出ようがない状態でした。
 *    直したあと、あとの作業でまた消えるのを防ぐために、機械で見張る形にしてあります。
 *
 *  ★大事な前提（お客様へのご説明用）
 *    1位になることを約束する仕組みではありません。順位を決めるのは検索会社です。
 *    この仕組みが保証するのは「1位を取りにいくための条件が、いつ見ても欠けていないこと」
 *    までです。
 *
 *  ★言葉を足すときの決まり
 *    ・1つの言葉に対して、狙うページは1つだけにすること。
 *      同じ言葉で2ページを狙うと、検索会社がどちらを出すか迷い、どちらも順位が落ちます
 *      （共食い）。check-seo.mjs が、他のページの題名に同じ言葉が入っていたら知らせます。
 *    ・inboundFrom には、そのページへ「その言葉を含むリンクの文字」で
 *      つないであるべきページを並べます。リンクの文字は、検索会社がそのページを
 *      何のページだと見なすかに効きます。
 *    ・minVisible は、読み手の目に入る本文に、その言葉が何回出ていればよいかです。
 *      多ければよいものではありません。不自然に詰め込むと、かえって順位が下がります。
 * ============================================================================
 */

export const targets = [
  /* ------------------------------------------------------------------ *
   *  ★2026-12-14 追加：社外取締役・経営顧問
   *
   *  なぜ足したか（検索の実数 2026-11-28）
   *    「社外取締役」は3か月で317回表示されて、クリックが0回でした。
   *    順位が低いからではありません。1ページ目には出ています。
   *    調べたところ、検索結果に出る説明文に「社外取締役」という
   *    言葉が1文字も入っていませんでした。探している方から見ると、
   *    自分が探しているものだと分からない状態です。同日、説明文を
   *    書き直しました。ここに載せて、また消えたら公開が止まるように
   *    しています。
   *
   *    「経営顧問」は141回表示・クリック0。記事とサービス一覧の
   *    2ページが同じ言葉で競合し、票が割れていました。どちらが本命かを
   *    検索会社に伝えるため、サービス一覧から記事へのリンクを置き、
   *    そのリンクをここで見張ります。
   *
   *  問いの文と言葉の定義を求めていない理由
   *    この2ページのよくあるご質問は、画面には出ていますが、
   *    この点検が読める書き方（summary / faq-q）ではありません。
   *    求める設定にすると、正しく置いてあるのに公開が止まります。
   *    書き方をそろえるのは別の作業として残します。
   * ------------------------------------------------------------------ */
  {
    q: '社外取締役',
    page: 'advisory-and-outside-director-consulting.html',
    url: 'https://trustep-japan.co.jp/advisory-and-outside-director-consulting.html',
    rivals: [],
    needTitle: true,
    needH1: true,
    needDesc: true,          /* ★2026-12-14 にここが欠けていました。外さないこと */
    needH2: true,
    needFaqQuestion: false,
    needDefinedTerm: false,
    minVisible: 10,
    /* ★この5本は、すでに「社外取締役」を含む文字でこのページへつないであります
         （2026-12-14 に確認）。記事を作り直すとリンクが消えることがあるため、
         ここで見張ります。欠けたら公開が止まります。 */
    inboundFrom: [
      'blog/2026-05-23-shagai-torishimariyaku-katsuyou.html',
      'blog/2026-11-04-komon-shagai-torishimariyaku-hoshu-souba.html',
      'blog/2026-11-26-chusho-shagai-torishimariyaku.html',
      'blog/2026-11-26-komon-dore-wo-oku.html',
      'blog/2026-11-26-shagai-komon-toha.html'
    ]
  },
  /* ------------------------------------------------------------------ *
   *  ★2026-12-18 追加：外部顧問（共食いを解いた直後なので、台帳で見張る）
   *
   *  なぜ足したか（検索の実数 2026-09-16〜12-15）
   *    「外部顧問」は3か月で269回表示されて、クリックは1回だけでした。
   *    順位が低いからではありません。**2ページが同じ言葉を取り合っていた**のです。
   *      ・blog/2026-11-26-gaibu-komon-toha.html             125回 /  7.0位 ← 本命
   *      ・blog/2026-05-23-shagai-torishimariyaku-katsuyou   143回 / 17.3位
   *    後者は題名には入れていませんが、説明文に「取締役顧問・外部顧問の呼び方」と
   *    書いてあり、検索会社から見ると同じ言葉を狙う2ページに見えていました。
   *    票が割れるので、どちらも上がりません。
   *
   *  何をしたか（2026-12-18）
   *    本命以外の2本から、説明文の「外部顧問」を外しました。
   *      ・2026-05-23 …「取締役顧問・外部顧問の呼び方」→「取締役顧問という呼び方の意味」
   *      ・2026-11-26-komon-dore-wo-oku …「外部顧問・社外顧問…」→「顧問・社外顧問…」
   *    本文からは外していません。本文にあるのは自然なことで、
   *    検索会社が迷うのは題名と説明文だからです。
   *
   *  ここに載せた意味
   *    また別の記事が説明文に「外部顧問」を入れたら、check-seo が知らせます。
   *    rivals に2本を挙げてあるので、戻ったらすぐ分かります。
   * ------------------------------------------------------------------ */
  /* ------------------------------------------------------------------ *
   *  ★2026-12-18 追加：Claude Code 研修（申込ページを本命にする）
   *
   *  なぜ足したか（検索の実数 2026-09-16〜12-15）
   *    「claude code 研修 法人」は3か月で130回表示されて、クリック0。
   *    しかも **申込ページが、自社のブログ記事に負けていた**。
   *      ・claude-training-lp.html                      130回 / 47.0位 ← 本命
   *      ・blog/2026-11-04-claude-code-hojin-kenshu.html   7回 / 21.3位
   *    「claude code 法人研修」でも LP 28.2位 / 記事 13.0位 で、やはり記事が上。
   *    申し込める側が下にいると、見つかっても申し込みに繋がらない。
   *
   *  原因（2026-12-18 に特定）
   *    LPの**大見出し(h1)に「Claude Code」も「法人」も入っていなかった**。
   *      前: 生成AIを"使える"組織へ／全3回・各2日間の実践研修
   *    記事のほうは題名も大見出しも「Claude Code 法人研修とは？」で、
   *    言葉がそろっていた。だから記事が上に出ていた。
   *
   *  何をしたか（2026-12-18）
   *    LPの大見出しを「法人向けClaude Code研修で／生成AIを"使える"組織へ」に変えた。
   *    売り文句（"使える"組織へ）は残したまま、言葉を前に出している。
   *    記事は消さない。「とは」を知りたい人には記事が要る。
   *    記事からLPへは「Claude／Claude Code研修プログラムのページ」の文字で繋がっている。
   *
   *  ★Claude Skills について
   *    「claude skills 研修」が21回・15.6位で出ているが、
   *    **講座では扱っていない**（2026-12-18 お客様に確認済み）。
   *    数字が惜しいからといって、扱っていないものをページに書かないこと。
   * ------------------------------------------------------------------ */
  {
    q: 'Claude Code研修',
    page: 'claude-training-lp.html',
    url: 'https://trustep-japan.co.jp/claude-training-lp.html',
    rivals: ['blog/2026-11-04-claude-code-hojin-kenshu.html'],
    needTitle: true,
    needH1: true,
    needDesc: true,
    needH2: false,
    needFaqQuestion: false,
    needDefinedTerm: false,
    /* ★6にしてある理由（2026-12-18）
         既定は10だが、このページで「Claude Code研修」という言い回しが
         自然に入るのは6か所までだった。残りは「Claude Code」単体（21回）や
         「生成AI研修」で書かれている。
         10に合わせて言い換えを増やすと、読んでいて不自然になる。
         このファイルの冒頭にも「多ければよいものではない。不自然に詰め込むと
         かえって順位が下がる」と書いてある。実際に書ける数に合わせた。 */
    minVisible: 6,
    /* 記事と services.html から繋いでいます。どちらかが切れたら公開が止まります。 */
    inboundFrom: ['blog/2026-11-04-claude-code-hojin-kenshu.html', 'services.html']
  },
  {
    q: '外部顧問',
    page: 'blog/2026-11-26-gaibu-komon-toha.html',
    url: 'https://trustep-japan.co.jp/blog/2026-11-26-gaibu-komon-toha.html',
    rivals: [
      'blog/2026-05-23-shagai-torishimariyaku-katsuyou.html',
      'blog/2026-11-26-komon-dore-wo-oku.html',
    ],
    needTitle: true,
    needH1: true,
    needDesc: true,
    needH2: true,
    needFaqQuestion: false,
    needDefinedTerm: false,
    minVisible: 10,
    /* ★2026-12-18 に advisory-and-outside-director-consulting.html へ置いたリンクです。
         リンクの文字は「外部顧問とは何か、社内顧問と何が違うのか」。
         サービスページから記事へつなぐことで、どちらが本命かを検索会社に伝えます。
         ここから「外部顧問」を外すと公開が止まります。 */
    inboundFrom: ['advisory-and-outside-director-consulting.html']
  },
  {
    q: '経営顧問',
    page: 'blog/2026-11-19-keiei-komon-towa-katsuyou.html',
    url: 'https://trustep-japan.co.jp/blog/2026-11-19-keiei-komon-towa-katsuyou.html',
    rivals: [],
    needTitle: true,
    needH1: true,
    needDesc: true,
    needH2: true,
    needFaqQuestion: false,
    needDefinedTerm: false,
    minVisible: 10,
    /* ★2026-12-14 に services.html へ置いたリンクです。
         リンクの文字は「経営顧問とは何を頼める仕組みか」。
         ここから「経営顧問」を外すと公開が止まります。 */
    inboundFrom: ['services.html']
  },
  {
    /* 狙う言葉 */
    q: 'AI OEM',
    /* 1位にしたいページ（サイトの中の場所） */
    page: 'fde-oem-lp.html',
    url: 'https://trustep-japan.co.jp/fde-oem-lp.html',
    /* 競い合う相手（2026-11-23 に調べたもの）。
       ・コーレ株式会社「OEM型AI受託サービス」（PR TIMESの発表）
       ・N2i「自社ブランドでAI業務改善サービスを提供する方法」（記事）
       どちらも同じ形を売っている会社です。言葉を置くだけでは抜けません。
       記事の本数と、ページの中身の濃さで差をつける必要があります。 */
    rivals: [
      'https://prtimes.jp/main/html/rd/p/000000066.000037237.html',
      'https://blog.n2i.jp/entry/ai-business-improvement-oem'
    ],
    needTitle: true,        /* ページの題名に入れる（いちばん効く） */
    needH1: true,           /* 大見出しに入れる */
    needDesc: true,         /* 検索結果に出る説明文に入れる */
    needH2: true,           /* 中見出しのどれかに入れる */
    needFaqQuestion: true,  /* よくあるご質問の問いの文に、検索された形で入れる */
    needDefinedTerm: true,  /* 構造化データ（DefinedTerm）で言葉の定義として渡す */
    minVisible: 8,
    inboundFrom: [
      'index.html',
      'fde-lp.html',
      'fde-compare.html',
      'fde-partner-lp.html',
      'grow/index.html',
      /* ★2026-11-30 追加。業種ページ12本＋一覧から OEM へつないだ分。
           業種のお客様を多く持っている会社様（専門商社・業界に強いベンダー）が
           ここに辿り着くため、いちばん近い読み手がいる場所。
           リンクの文字は、フッターの「AI OEM提供（御社ブランド）」が条件を満たす。
           本文側のボタンは業種名を入れた言い回しにしてあり、言葉を詰め込んでいない。
           生成元は tools/build-industries.mjs（手で直さないこと）。
         ★2026-11-30 21:21、別の作業窓がこのファイルと build-industries.mjs を
           前の版に戻し、この追加と OEM の区画がいったん消えた。
           消えたまま公開すると本番から導線が無くなるので、
           公開前に必ず node tools/check-seo.mjs を通すこと（ここが欠けると止まる）。 */
      'industries/index.html',
      'industries/construction.html',
      'industries/manufacturing.html',
      'industries/wholesale.html',
      'industries/logistics.html',
      'industries/realestate.html',
      'industries/nursing-care.html',
      'industries/medical.html',
      'industries/professional.html',
      'industries/staffing.html',
      'industries/retail.html',
      'industries/food-hospitality.html',
      'industries/maintenance.html'
    ]
  },
  {
    q: 'FDE OEM',
    page: 'fde-oem-lp.html',
    url: 'https://trustep-japan.co.jp/fde-oem-lp.html',
    /* ★この言葉は、日本語で書いている会社がほぼありません（2026-11-23 時点）。
         海外では FDE が銃器の色の名前（Flat Dark Earth）として使われているため、
         英語の検索結果はその部品が並びます。日本語で「FDE OEM」と書いてあるページを
         当社が持てば、取りに行ける見込みが高い言葉です。
       ★ただし、検索する人の数そのものが少ない言葉です。
         1位になっても、来る人数は「AI OEM」より少なくなります。 */
    rivals: [],
    needTitle: true,
    needH1: false,          /* 大見出しは「AI OEM」を優先する（詰め込むと読めなくなる） */
    needDesc: true,
    needH2: true,
    needFaqQuestion: true,
    needDefinedTerm: true,
    minVisible: 5,
    inboundFrom: [
      'fde-lp.html',
      'fde-compare.html'
    ]
  },
  /* ------------------------------------------------------------------ *
   *  ★2026-12-04 追加：ホワイトラベル（代表のご指示）
   *
   *  なぜ足したか
   *    「FDE」という言葉は、まだ世の中に知られていません。
   *    「OEM」で探す方には届いていますが、同じものを
   *    「ホワイトラベル」という言い方で探す方には1文字も届いて
   *    いませんでした。中身は合っているのに言葉が無い、という
   *    2026-11-23 と同じ形です。
   *
   *  食い合いについて
   *    「ホワイトラベル」を題名に持つページは、2026-12-04 時点で
   *    記事1本（white-label-ai-toha）だけです。狙うページを
   *    fde-oem-lp.html にしているのは、この言葉で探す方が
   *    最後にご覧になるのは条件のページだからです。
   *    記事は入口、このページが着地です。
   *
   *  題名と大見出しには入れません
   *    題名は既に「AI OEM・FDE OEMのご提供」で2語を持っています。
   *    3語目を入れると読めなくなり、どの言葉で狙っているのかも
   *    ぼやけます。中見出し・問いの文・言葉の定義で伝わります。
   * ------------------------------------------------------------------ */
  {
    q: 'ホワイトラベル',
    page: 'fde-oem-lp.html',
    url: 'https://trustep-japan.co.jp/fde-oem-lp.html',
    rivals: [],
    needTitle: false,
    needH1: false,
    needDesc: false,
    needH2: true,
    needFaqQuestion: true,
    needDefinedTerm: true,
    minVisible: 3,
    /* ★記事の本文に「ホワイトラベル（AI OEM）でのご提供のご案内」という
         文字でリンクを置いてあります。リンクの文字は、検索会社が
         そのページを何のページだと見なすかに効きます。
         記事のデータ（tools/article-data/white-label-ai-toha.json）から
         このリンクを消すと、公開が止まります。 */
    inboundFrom: ['blog/2026-12-04-white-label-ai-toha.html']
  },
  {
    /* ------------------------------------------------------------------ *
     *  AI開発エンジニアの業務委託募集（2026-12-01 追加）
     *
     *  ★なぜ台帳に載せるか
     *    募集ページを会社のホームページ側へ移したあと、
     *    採用情報とトップページからの導線が無いままでした。
     *    導線が無いと、検索会社から見て「サイトの中で大事なページ」に
     *    見えません。載せた導線が、あとの作業で黙って消えるのを防ぐため、
     *    公開前に機械で見張る形にしています（欠けたら公開が止まります）。
     *
     *  ★狙いは「登録が増えること」です。順位そのものは検索会社が決めます。
     * ------------------------------------------------------------------ */
    q: 'FDEパートナー',
    page: 'fde-engineer-lp.html',
    url: 'https://trustep-japan.co.jp/fde-engineer-lp.html',
    /* 競い合う相手は、同じ呼び名では存在しません（当社が使っている呼び名のため）。
       実際に競うのは「業務委託 エンジニア 完全在宅」などの一般的な言い方で、
       そちらは求人サイトが上位を占めます。
       そのため、求人情報（JobPosting）を入れて検索の求人枠に出すことと、
       言葉の定義を渡して AI の回答に出ることの2つで取りに行きます。 */
    rivals: [],
    needTitle: true,
    needH1: false,          /* 大見出しは読み手に向けた一文を優先する */
    needDesc: true,
    needH2: true,
    needFaqQuestion: true,
    needDefinedTerm: true,
    minVisible: 7,
    /* ★2026-12-02 追加：支える記事2本も、リンク元として見張ります。
         記事は作り直すと、データに入っていないものが全部消えます
         （2026-11-22 に実際に消えました）。
         そこで、この2本から募集ページへのリンクが消えたら
         公開が止まるようにしています。
         記事の本文のリンクは「/」から始める形で書いてください
         （../ で書くと、この点検が見つけられません）。 */
    inboundFrom: [
      'index.html',
      'recruit.html',
      'blog/2026-12-02-kanzen-zaitaku-shu1-kaihatsu.html',
      'blog/2026-12-02-eigyo-shinakutemo-anken.html'
    ]
  },
  {
    q: 'AI開発エンジニア',
    page: 'fde-engineer-lp.html',
    url: 'https://trustep-japan.co.jp/fde-engineer-lp.html',
    /* ★検索する人の数が多い言い方です。
         相手は求人サイト（Indeed・求人ボックス・レバテックなど）で、
         1位は簡単ではありません。
         それでも、求人情報を入れたページは検索の求人枠に出る見込みがあり、
         そこは求人サイトと別の枠です。 */
    rivals: [],
    needTitle: true,
    needH1: false,
    needDesc: true,
    needH2: true,
    needFaqQuestion: true,
    needDefinedTerm: true,
    minVisible: 5,
    /* ★2026-12-02 追加：上の「FDEパートナー」と同じ理由で、支える記事2本も見張ります。 */
    inboundFrom: [
      'index.html',
      'recruit.html',
      'blog/2026-12-02-kanzen-zaitaku-shu1-kaihatsu.html',
      'blog/2026-12-02-eigyo-shinakutemo-anken.html'
    ]
  },
  {
    /* ------------------------------------------------------------------ *
     *  FDE支援（2026-12-02 追加・代表のご指示「語を決める」）
     *
     *  ★なぜ台帳に載せるか
     *    fde-lp.html は、下ごしらえの点検が48点満点で、サイトマップにも
     *    AI向けの説明書にも載り、サイト内179ページからリンクされている
     *    のに、狙う言葉が1つも決まっていませんでした。台帳には
     *    「他のページへのリンク元」としてしか載っていない状態です。
     *    器はできているのに、宛名が書いていない形でした。
     *
     *  ★なぜ「FDE支援」にしたか
     *    実測（2026-11-28 取得・3か月）で、FDE という言葉のかたまりは
     *    32語・390表示・26クリック・平均18.6位あり、検索する人が
     *    実際にいます。そのうえで「FDE支援」は、題名に持っている
     *    ページが fde-lp.html と記事1本（fde-shien-toha）だけで、
     *    取り合いになりません。
     *
     *  ★なぜ「システム開発 費用」「相場」「月額」にしなかったか
     *    表示はこちらの方が多い（システム開発のかたまりで63語・227表示）
     *    のですが、題名にその言葉を持つページが既に3つあります。
     *      ・trust-forge-mitsumori.html（見積診断）
     *      ・blog/2026-10-26-system-kaihatsu-hiyou-souba.html（費用相場）
     *      ・blog/2026-11-22-system-kaihatsu-gekkagaku-erabikata.html（月額）
     *    ここに4つ目を足すと、4ページで同じ言葉を取り合うことになり、
     *    どれも順位が落ちます。先にこの3ページの役割を整理しないと
     *    足せません（別の作業として残します）。
     *
     *  ★大見出し（h1）には入れません
     *    h1は「契約前に、御社専用のAIシステムを無料で体験。」です。
     *    ここを言葉に合わせて書き換えると、いちばん効いている
     *    呼びかけが弱くなります。題名・説明文・中見出し・問いの文で
     *    伝わるため、h1は触りません。
     * ------------------------------------------------------------------ */
    /* 2026-12-23 追加「FDEとは」。意味を調べる方の本命は記事1本に決める。
       実測（9/21〜12/21）239表示・0クリック・平均37.6位。
       ほかの記事の題名に「FDEとは」を足さないこと（取り合いになる）。 */
    q: 'FDEとは',
    page: 'blog/2026-10-26-fde-towa.html',
    url: 'https://trustep-japan.co.jp/blog/2026-10-26-fde-towa.html',
    rivals: [],
    needTitle: true,
    needH1: true,
    needDesc: true,
    needH2: false,
    needFaqQuestion: true,
    needDefinedTerm: false,
    minVisible: 2,
    inboundFrom: [
      'fde-lp.html',
      'fde-engineer-lp.html',
      'blog/2026-11-24-fde-shien-toha.html',
      'blog/2026-12-22-claude-fde-toha.html'
    ]
  },
  {
    q: 'FDE支援',
    page: 'fde-lp.html',
    url: 'https://trustep-japan.co.jp/fde-lp.html',
    rivals: [],
    needTitle: true,
    needH1: false,
    needDesc: true,
    needH2: true,
    needFaqQuestion: true,
    needDefinedTerm: true,
    minVisible: 5,
    /* ★リンクの文字に「FDE支援」が入っていることを確かめたページだけを
         並べています（2026-12-02 に16ページで確認）。
         index.html は「FDEの詳細を見る」だったため、同日
         「FDE支援の詳細を見る」に直しました。 */
    inboundFrom: [
      'index.html',
      'services.html',
      'about.html',
      'faq.html',
      'fde-oem-lp.html',
      'fde-engineer-lp.html'
    ]
  },
  /* ------------------------------------------------------------------ *
   *  ★2026-12-04 追加：養成講座（受講していただく方を増やすため）
   *
   *  なぜ足したか
   *    講座のページは中身が厚く、構造化データも入っているのに、
   *    この台帳に1語も載っていませんでした。
   *    つまり「どの言葉で探されたときに出したいか」を決めないまま
   *    置いてあり、検索でどこを取りにいくのかが定まっていませんでした。
   *
   *  言葉の選び方
   *    ページが自ら名乗っている「次世代型FDE養成講座」は、
   *    世の中で検索される言葉ではありません（当社だけの呼び名のため）。
   *    探している方が実際に打つのは「AI開発スクール」
   *    「AIエンジニア養成講座」のほうです。
   *    中身は合っているのに言葉が無い、という 2026-11-23 と同じ形です。
   *
   *  食い合いについて
   *    「AI開発エンジニア」は募集ページ（fde-engineer-lp.html）が狙う言葉です。
   *    似ていますが、探している方の目的が違います
   *    （こちらは「学びたい」、あちらは「仕事を受けたい」）。
   *    題名の重なりは check-seo.mjs が見張ります。
   * ------------------------------------------------------------------ */
  {
    q: 'AI開発スクール',
    page: 'fde-academy-lp.html',
    url: 'https://trustep-japan.co.jp/fde-academy-lp.html',
    rivals: [],
    needTitle: true,
    needH1: false,
    needDesc: true,
    needH2: true,
    needFaqQuestion: true,
    needDefinedTerm: true,
    minVisible: 5,
    /* ★支える記事も、リンク元として見張ります。
         記事は作り直すと、データに入っていないものが全部消えます。
         本文のリンクは「/」から始める形で書いてください
         （../ で書くと、この点検が見つけられません）。 */
    inboundFrom: [
      'index.html',
      'fde-lp.html',
      'blog/2026-12-04-manabi-owatta-ato-shigoto.html',
      'blog/2026-12-04-dokugaku-te-ga-tomaru.html',
      /* ★これで支える記事は3本。上限に達したので、これ以上は増やせません
           （増やすと、どれを出すか検索会社が迷い、どれも順位が落ちます）。 */
      'blog/2026-12-04-ai-ga-kakeru-nara.html'
    ]
  },
  {
    q: 'AIエンジニア養成講座',
    page: 'fde-academy-lp.html',
    url: 'https://trustep-japan.co.jp/fde-academy-lp.html',
    rivals: [],
    needTitle: false,
    needH1: false,
    needDesc: true,
    needH2: true,
    needFaqQuestion: true,
    needDefinedTerm: true,
    minVisible: 4,
    inboundFrom: ['index.html']
  },
  /* ================================================================== *
   *  ★2026-12-10 追加：代表のご指示で足した4語
   *
   *  なぜ足したか
   *    ご指示のあった6語を Search Console の記録（2026-11-28 時点・
   *    直近3か月／上位150語）で確かめたところ、次の状態でした。
   *
   *      FDE          表示 20回・平均 35.1位（検索結果の4ページ目あたり）
   *      FDE支援      記録なし（この台帳には登録済み・受け皿は fde-lp.html）
   *      FDEサポート  記録なし／サイト内に1文字も書かれていなかった
   *      AI業務改善   記録なし／受け皿になるページが1枚も無かった
   *      AIコンサル   記録なし／AI顧問という当社の呼び方だけで名乗っていた
   *      AI新規事業   記録なし／受け皿になるページが1枚も無かった
   *
   *    「記録なし」は、順位が低いのではなく、検索結果に1度も出ていない
   *    という意味です。出ていないものは順位も上がりません。
   *    2026-11-23 の「AI OEM」と同じ形（中身はあるのに言葉が無い）です。
   *
   *  食い合いについて
   *    「AI業務改善」と「AI新規事業」は、わざと別のページに分けています。
   *    前者はいまの仕事を楽にする話、後者は新しく売るものを作る話で、
   *    探している方の目的が違うためです。1枚にまとめると、
   *    どちらの言葉でも中途半端になります。
   * ================================================================== */
  {
    q: 'AI業務改善',
    page: 'ai-gyomu-kaizen.html',
    url: 'https://trustep-japan.co.jp/ai-gyomu-kaizen.html',
    rivals: [],
    needTitle: true,
    needH1: false,          /* h1は「AIで業務改善。報告書ではなく、動くものを。」
                               言葉は入っているが、確かめ方は題名・説明文・
                               中見出し・問いの文に任せる */
    needDesc: true,
    needH2: false,          /* 中見出しは読みやすさを優先。詰め込まない */
    needFaqQuestion: true,
    needDefinedTerm: false, /* 定義は画面の定義文（aio-def）で出している */
    minVisible: 5,
    inboundFrom: [
      'fde-lp.html',
      'ai-komon.html',
      'ai-shinki-jigyo.html'
    ]
  },
  /* ★2026-12-23 追加：ホームページ制作・LP制作。それまで受け皿のページが無く、
     3か月で表示0回だった（Search Console 2026-09-21〜12-20）。
     2つの言葉を同じページで受ける（分けると中身が重なり、互いに順位を下げるため）。 */
  {
    q: 'ホームページ制作',
    page: 'homepage-seisaku.html',
    url: 'https://trustep-japan.co.jp/homepage-seisaku.html',
    rivals: [],
    needTitle: true,
    needH1: true,
    needDesc: true,
    needH2: true,
    needFaqQuestion: true,
    needDefinedTerm: true,
    minVisible: 5,
    inboundFrom: ['fde-lp.html', 'blog/2026-11-22-ibaraki-system-kaihatsu-kaisha.html']
  },
  {
    q: 'LP制作',
    page: 'homepage-seisaku.html',
    url: 'https://trustep-japan.co.jp/homepage-seisaku.html',
    rivals: [],
    needTitle: true,
    needH1: true,
    needDesc: true,
    needH2: true,
    needFaqQuestion: true,
    needDefinedTerm: true,
    minVisible: 5,
    inboundFrom: ['fde-lp.html', 'blog/2026-11-22-ibaraki-system-kaihatsu-kaisha.html']
  },
  /* ★2026-12-23 追加：AI動画制作。それまで動画の受け皿のページが無かった。 */
  {
    q: 'AI動画制作',
    page: 'ai-douga-seisaku.html',
    url: 'https://trustep-japan.co.jp/ai-douga-seisaku.html',
    rivals: [],
    needTitle: true,
    needH1: true,
    needDesc: true,
    needH2: true,
    needFaqQuestion: true,
    needDefinedTerm: true,
    minVisible: 5,
    inboundFrom: ['fde-lp.html', 'blog/2026-12-18-sns-content-sakusei-ai.html']
  },
  /* ★2026-12-23 追加：見積書・請求書の自動化。大見出しは「見積書も請求書も、自動化。」で、言葉がつながっていないため needH1 は見ない。 */
  {
    q: '請求書の自動化',
    page: 'mitsumori-seikyu-jidoka.html',
    url: 'https://trustep-japan.co.jp/mitsumori-seikyu-jidoka.html',
    rivals: [],
    needTitle: true,
    needH1: false,
    needDesc: true,
    needH2: true,
    needFaqQuestion: true,
    needDefinedTerm: true,
    minVisible: 5,
    inboundFrom: ['fde-lp.html', 'blog/2026-10-26-system-kaihatsu-hiyou-souba.html', 'industries/construction.html']
  },
  /* ★2026-12-23 追加：社外Web担当（ホームページの更新・点検・改善を月額で）。パソコンや社内ネットワークの保守は引き受けていないので、情シス代行の言葉は狙わない。 */
  {
    q: '社外Web担当',
    page: 'shagai-web-tantou.html',
    url: 'https://trustep-japan.co.jp/shagai-web-tantou.html',
    rivals: [],
    needTitle: true,
    needH1: true,
    needDesc: true,
    needH2: true,
    needFaqQuestion: true,
    needDefinedTerm: true,
    minVisible: 5,
    inboundFrom: ['fde-lp.html', 'blog/2026-12-18-ga4-ai-assistant-wakaru-koto.html']
  },
  /* ★2026-12-24 追加：AI検索対策（LLMO対策）。頼み先を探す人の受け皿。調べ方・直し方の記事4本はここへつなぐ。 */
  {
    q: 'AI検索対策',
    page: 'ai-kensaku-taisaku.html',
    url: 'https://trustep-japan.co.jp/ai-kensaku-taisaku.html',
    rivals: [],
    needTitle: true,
    needH1: true,
    needDesc: true,
    needH2: true,
    needFaqQuestion: true,
    needDefinedTerm: true,
    minVisible: 5,
    inboundFrom: ['fde-lp.html', 'blog/2026-11-28-chatgpt-gemini-jisha-denai.html', 'blog/2026-11-28-google-shamei-kakikae.html']
  },
  /* ★2026-12-24 追加：エクセル管理のシステム化。「エクセル 限界」の記事を読んだ人の相談先。 */
  {
    q: 'エクセル管理のシステム化',
    page: 'excel-system-ka.html',
    url: 'https://trustep-japan.co.jp/excel-system-ka.html',
    rivals: [],
    needTitle: true,
    needH1: true,
    needDesc: true,
    needH2: true,
    needFaqQuestion: true,
    needDefinedTerm: true,
    minVisible: 5,
    inboundFrom: ['fde-lp.html', 'blog/2026-11-22-excel-kanri-genkai-sign.html', 'blog/2026-10-26-system-kaihatsu-hiyou-souba.html', 'industries/construction.html']
  },
  /* ★2026-12-24 追加：システムの引き継ぎ・改修。「システム乗り換え」の記事を読んだ人の相談先。 */
  {
    q: 'システムの引き継ぎ・改修',
    page: 'system-hikitsugi.html',
    url: 'https://trustep-japan.co.jp/system-hikitsugi.html',
    rivals: [],
    needTitle: true,
    needH1: true,
    needDesc: true,
    needH2: true,
    needFaqQuestion: true,
    needDefinedTerm: true,
    minVisible: 5,
    inboundFrom: ['fde-lp.html', 'blog/2026-12-01-system-norikae-tejun.html', 'blog/2026-11-22-ibaraki-system-kaihatsu-kaisha.html']
  },
  /* ★2026-12-24 追加：社内AIの構築。作り方の記事（社内AIの作り方）を読んだ人の相談先。 */
  {
    q: '社内AIの構築',
    page: 'shanai-ai-kouchiku.html',
    url: 'https://trustep-japan.co.jp/shanai-ai-kouchiku.html',
    rivals: [],
    needTitle: true,
    needH1: true,
    needDesc: true,
    needH2: true,
    needFaqQuestion: true,
    needDefinedTerm: true,
    minVisible: 5,
    inboundFrom: ['fde-lp.html', 'blog/2026-12-01-shanai-ai-tsukurikata.html', 'blog/2026-08-21-chatgpt-claude-tsukaiwake.html']
  },
  /* ★2026-12-24 追加：受注管理システムの開発。受発注のミス・在庫のズレの記事を読んだ人の相談先。 */
  {
    q: '受注管理システムの開発',
    page: 'juchu-zaiko.html',
    url: 'https://trustep-japan.co.jp/juchu-zaiko.html',
    rivals: [],
    needTitle: true,
    needH1: true,
    needDesc: true,
    needH2: true,
    needFaqQuestion: true,
    needDefinedTerm: true,
    minVisible: 5,
    inboundFrom: ['fde-lp.html', 'blog/2026-10-27-juhatchu-miss-nakusu.html', 'industries/wholesale.html']
  },
  /* ★2026-12-24 追加：営業管理システムの構築。SFAの定着・営業の属人化の記事を読んだ人の相談先。 */
  {
    q: '営業管理システムの構築',
    page: 'eigyo-kanri.html',
    url: 'https://trustep-japan.co.jp/eigyo-kanri.html',
    rivals: [],
    needTitle: true,
    needH1: true,
    needDesc: true,
    needH2: true,
    needFaqQuestion: true,
    needDefinedTerm: true,
    minVisible: 5,
    inboundFrom: ['fde-lp.html', 'blog/2026-05-19-sfa-katsuyou-5gensoku.html', 'blog/2026-11-04-eigyo-shikumika.html']
  },
  /* ★2026-12-24 追加：点検アプリの開発。点検報告書・点検表の記事を読んだ人の相談先。 */
  {
    q: '点検アプリの開発',
    page: 'tenken-app.html',
    url: 'https://trustep-japan.co.jp/tenken-app.html',
    rivals: [],
    needTitle: true,
    needH1: true,
    needDesc: true,
    needH2: true,
    needFaqQuestion: true,
    needDefinedTerm: true,
    minVisible: 5,
    inboundFrom: ['fde-lp.html', 'blog/2026-10-27-tenken-houkokusho-sakusei-kouritsu.html', 'blog/2026-12-21-setsubi-tenkenhyo-mihon.html', 'industries/maintenance.html']
  },
  /* ★2026-12-24 追加：工事原価管理システムの開発。工事台帳の記事と建設業のページを読んだ人の相談先。 */
  {
    q: '工事原価管理システムの開発',
    page: 'koji-genka.html',
    url: 'https://trustep-japan.co.jp/koji-genka.html',
    rivals: [],
    needTitle: true,
    needH1: true,
    needDesc: true,
    needH2: true,
    needFaqQuestion: true,
    needDefinedTerm: true,
    minVisible: 5,
    inboundFrom: ['fde-lp.html', 'industries/construction.html', 'blog/2026-10-27-koji-daicho-excel-genkai.html', 'blog/2026-12-21-koji-daicho-mihon.html']
  },
  /* ★2026-12-24 追加：配車システムの構築。配車の記事と運送業のページを読んだ人の相談先。 */
  {
    q: '配車システムの構築',
    page: 'haisha-system.html',
    url: 'https://trustep-japan.co.jp/haisha-system.html',
    rivals: [],
    needTitle: true,
    needH1: true,
    needDesc: true,
    needH2: true,
    needFaqQuestion: true,
    needDefinedTerm: true,
    minVisible: 5,
    inboundFrom: ['fde-lp.html', 'industries/logistics.html', 'blog/2026-10-27-haisha-kousokujikan-kanri.html']
  },
  /* ★2026-12-25 追加：中小企業のAX支援。AXやAIの定着の記事を読んだ人の相談先。 */
  {
    q: '中小企業のAX支援',
    page: 'ax-shien.html',
    url: 'https://trustep-japan.co.jp/ax-shien.html',
    rivals: [],
    needTitle: true,
    needH1: true,
    needDesc: true,
    needH2: true,
    needFaqQuestion: true,
    needDefinedTerm: true,
    minVisible: 5,
    inboundFrom: ['fde-lp.html', 'grow/index.html', 'blog/2026-10-26-ai-teichaku-shinai-riyu.html', 'blog/2026-12-01-shanai-ai-tsukurikata.html', 'ai-gyomu-kaizen.html', 'ai-komon.html', 'shanai-ai-kouchiku.html', 'mitasu-consul.html', 'corporate-custom-ai-training.html', 'blog/2026-11-04-dx-consul-erabikata.html', 'blog/2026-11-26-ai-dounyu-poc-domari.html', 'blog/2026-10-28-hojokin-de-ai-system-dounyu.html', 'blog/2026-09-03-chusho-dx-5step.html']
  },
  /* ★2026-12-25 追加：国の業種別ガイドの12業種。業種の一覧からのリンクが消えたら止める。 */
  {
    q: '宿泊業のAI活用',
    page: 'industries/hotel-ryokan.html',
    url: 'https://trustep-japan.co.jp/industries/hotel-ryokan.html',
    rivals: [],
    needTitle: true,
    needH1: true,
    needDesc: false,
    needH2: true,
    needFaqQuestion: true,
    needDefinedTerm: true,
    minVisible: 4,
    inboundFrom: ['industries/index.html']
  },
  {
    q: '理容室のAI活用',
    page: 'industries/barber.html',
    url: 'https://trustep-japan.co.jp/industries/barber.html',
    rivals: [],
    needTitle: true,
    needH1: true,
    needDesc: false,
    needH2: true,
    needFaqQuestion: true,
    needDefinedTerm: true,
    minVisible: 4,
    inboundFrom: ['industries/index.html']
  },
  {
    q: '美容室のAI活用',
    page: 'industries/beauty-salon.html',
    url: 'https://trustep-japan.co.jp/industries/beauty-salon.html',
    rivals: [],
    needTitle: true,
    needH1: true,
    needDesc: false,
    needH2: true,
    needFaqQuestion: true,
    needDefinedTerm: true,
    minVisible: 4,
    inboundFrom: ['industries/index.html']
  },
  {
    q: 'クリーニング店のAI活用',
    page: 'industries/laundry.html',
    url: 'https://trustep-japan.co.jp/industries/laundry.html',
    rivals: [],
    needTitle: true,
    needH1: true,
    needDesc: false,
    needH2: true,
    needFaqQuestion: true,
    needDefinedTerm: true,
    minVisible: 4,
    inboundFrom: ['industries/index.html']
  },
  {
    q: '冠婚葬祭業のAI活用',
    page: 'industries/ceremonial.html',
    url: 'https://trustep-japan.co.jp/industries/ceremonial.html',
    rivals: [],
    needTitle: true,
    needH1: true,
    needDesc: false,
    needH2: true,
    needFaqQuestion: true,
    needDefinedTerm: true,
    minVisible: 4,
    inboundFrom: ['industries/index.html']
  },
  {
    q: '自動車整備業のAI活用',
    page: 'industries/auto-repair.html',
    url: 'https://trustep-japan.co.jp/industries/auto-repair.html',
    rivals: [],
    needTitle: true,
    needH1: true,
    needDesc: false,
    needH2: true,
    needFaqQuestion: true,
    needDefinedTerm: true,
    minVisible: 4,
    inboundFrom: ['industries/index.html']
  },
  {
    q: 'ビルメンテナンス業のAI活用',
    page: 'industries/building-maintenance.html',
    url: 'https://trustep-japan.co.jp/industries/building-maintenance.html',
    rivals: [],
    needTitle: true,
    needH1: true,
    needDesc: false,
    needH2: true,
    needFaqQuestion: true,
    needDefinedTerm: true,
    minVisible: 4,
    inboundFrom: ['industries/index.html']
  },
  {
    q: '警備業のAI活用',
    page: 'industries/security-guard.html',
    url: 'https://trustep-japan.co.jp/industries/security-guard.html',
    rivals: [],
    needTitle: true,
    needH1: true,
    needDesc: false,
    needH2: true,
    needFaqQuestion: true,
    needDefinedTerm: true,
    minVisible: 4,
    inboundFrom: ['industries/index.html']
  },
  {
    q: '食品製造業のAI活用',
    page: 'industries/food-manufacturing.html',
    url: 'https://trustep-japan.co.jp/industries/food-manufacturing.html',
    rivals: [],
    needTitle: true,
    needH1: true,
    needDesc: false,
    needH2: true,
    needFaqQuestion: true,
    needDefinedTerm: true,
    minVisible: 4,
    inboundFrom: ['industries/index.html']
  },
  {
    q: '障害福祉のAI活用',
    page: 'industries/disability-welfare.html',
    url: 'https://trustep-japan.co.jp/industries/disability-welfare.html',
    rivals: [],
    needTitle: true,
    needH1: true,
    needDesc: false,
    needH2: true,
    needFaqQuestion: true,
    needDefinedTerm: true,
    minVisible: 4,
    inboundFrom: ['industries/index.html']
  },
  {
    q: '保育園のAI活用',
    page: 'industries/childcare.html',
    url: 'https://trustep-japan.co.jp/industries/childcare.html',
    rivals: [],
    needTitle: true,
    needH1: true,
    needDesc: false,
    needH2: true,
    needFaqQuestion: true,
    needDefinedTerm: true,
    minVisible: 4,
    inboundFrom: ['industries/index.html']
  },
  {
    q: '農業・水産業のAI活用',
    page: 'industries/agriculture.html',
    url: 'https://trustep-japan.co.jp/industries/agriculture.html',
    rivals: [],
    needTitle: true,
    needH1: true,
    needDesc: false,
    needH2: true,
    needFaqQuestion: true,
    needDefinedTerm: true,
    minVisible: 4,
    inboundFrom: ['industries/index.html']
  },
  /* ★2026-12-25 追加：全国対応のシステム開発。街の名前で開発会社を探す方と、遠方から頼みたい方の相談先。 */
  {
    q: '全国対応のシステム開発',
    page: 'zenkoku.html',
    url: 'https://trustep-japan.co.jp/zenkoku.html',
    rivals: [],
    needTitle: true,
    needH1: true,
    needDesc: true,
    needH2: false,
    needFaqQuestion: true,
    needDefinedTerm: true,
    minVisible: 5,
    inboundFrom: ['fde-lp.html', 'blog/2026-12-25-jimoto-enpou-kaihatsu.html', 'blog/2026-12-25-gaichu-merit-demerit.html', 'blog/2026-12-25-system-hacchusho.html']
  },
  /* ★2026-12-26 追加：省力化補助金でシステム開発。補助金を使って専用のシステムを作りたい方の相談先。 */
  {
    q: '省力化補助金でシステム開発',
    page: 'shoryokuka-hojokin.html',
    url: 'https://trustep-japan.co.jp/shoryokuka-hojokin.html',
    rivals: [],
    needTitle: true,
    needH1: true,
    needDesc: true,
    needH2: false,
    needFaqQuestion: true,
    needDefinedTerm: true,
    minVisible: 5,
    inboundFrom: ['fde-lp.html', 'ax-shien.html', 'blog/2026-12-25-2027-yosan-ai-hojokin.html', 'blog/2026-11-22-shoryokuka-hojokin-2026.html']
  },
  /* ★2026-12-26 追加：システム開発の依頼書（RFP）。発注の直前にいる方が、地域に関係なく探す言葉。 */
  {
    q: 'システム開発の依頼書',
    page: 'system-iraisho.html',
    url: 'https://trustep-japan.co.jp/system-iraisho.html',
    rivals: [],
    needTitle: true,
    needH1: true,
    needDesc: true,
    needH2: false,
    needFaqQuestion: true,
    needDefinedTerm: true,
    minVisible: 5,
    inboundFrom: ['fde-lp.html', 'zenkoku.html', 'trust-forge-mitsumori.html', 'blog/2026-12-24-kaihatsu-aimitsumori.html', 'blog/2026-12-24-kaihatsu-gaisha-sagashikata.html', 'blog/2026-12-18-yoken-teigi-kimatte-inai.html']
  },
  {
    q: 'AI新規事業',
    page: 'ai-shinki-jigyo.html',
    url: 'https://trustep-japan.co.jp/ai-shinki-jigyo.html',
    rivals: [],
    needTitle: true,
    needH1: false,
    needDesc: true,
    needH2: false,
    needFaqQuestion: false, /* 問いの文は「新規事業」の言い回しで書いている。
                               「AI新規事業」とそのまま書くと日本語が不自然になる */
    needDefinedTerm: false,
    minVisible: 4,
    inboundFrom: [
      'fde-lp.html',
      'ai-gyomu-kaizen.html'
    ]
  },
  {
    q: 'AIコンサル',
    page: 'ai-komon.html',
    url: 'https://trustep-japan.co.jp/ai-komon.html',
    rivals: [],
    needTitle: true,
    needH1: false,          /* h1は「助言で終わらない、AI顧問。」のまま。
                               ここを書き換えると、いちばん効いている呼びかけが弱くなる */
    needDesc: true,
    needH2: true,
    needFaqQuestion: true,
    needDefinedTerm: true,
    minVisible: 5,
    inboundFrom: [
      'fde-lp.html',
      'ai-gyomu-kaizen.html'
    ]
  },
  {
    /* ------------------------------------------------------------------ *
     *  ★題名には入れません（needTitle: false）
     *    fde-lp.html の題名は「FDE支援」で順位が付いており、
     *    ファイルの先頭にも「消すと公開を止める」と書いてあります。
     *    題名は70字までという決まりもあるため、ここを長くすると
     *    いちばん効いている言葉が後ろへ押し出されます。
     *    FDEサポートは、説明文・中見出し・問いの文・用語の定義で伝えます。
     * ------------------------------------------------------------------ */
    q: 'FDEサポート',
    page: 'fde-lp.html',
    url: 'https://trustep-japan.co.jp/fde-lp.html',
    rivals: [],
    needTitle: false,
    needH1: false,
    needDesc: true,
    needH2: true,
    needFaqQuestion: true,
    needDefinedTerm: true,
    minVisible: 3,
    inboundFrom: []
  }
];

/* ============================================================================
 *  別ドメインのページへの導線の台帳（externalTargets・2026-12-05 追加）
 * ----------------------------------------------------------------------------
 *  ★なぜ別の台帳にしたか
 *    上の targets は「このフォルダの中にあるページ」を狙う仕組みで、
 *    join(ROOT, page) でファイルを読みに行きます。
 *    講座LPは別のドメイン（fde-course.trustep-japan.co.jp・Vercel）にあり、
 *    このフォルダにファイルがありません。targets に載せると
 *    「狙うページがありません」で必ず止まってしまいます。
 *
 *  ★何を見張るか
 *    「このサイトの、どのページから、どんなリンクの文字で、
 *      その外部ページへつないであるか」だけを見張ります。
 *    外部ページの中身（題名・大見出し・構造化データ）は、
 *    向こう側の案件で別に見張っています。
 *
 *  ★なぜ必要か（2026-12-05）
 *    講座LPを12月4日に公開したのに、このサイトから1本もリンクが無く、
 *    site: 検索でも1件も出ませんでした（当日実測）。
 *    検索会社はリンクをたどって新しいページを見つけるため、
 *    リンクが0本だと見つけてもらう道そのものがありません。
 *    入れた導線が、あとの作業で黙って消えるのを防ぐため、
 *    公開前に機械で見張ります（欠けたら公開が止まります）。
 * ============================================================================ */
export const externalTargets = [
  {
    /* つなぎ先（別ドメイン） */
    url: 'https://fde-course.trustep-japan.co.jp/',
    /* リンクの文字に必ず入っていてほしい言葉。
       検索会社は、リンクの文字からそのページが何のページかを判断します。
       講座LP側が狙っている3語のうち、この会社サイトのどのページも
       題名に持っていない語を選んでいます（食い合いを避けるため）。 */
    q: 'Claude Code 実践講座',
    /* その言葉を含むリンクで、つないであるべきページ */
    inboundFrom: [
      'index.html',
      'services.html',
      'claude-training-lp.html',
      'fde-academy-lp.html'
    ]
  },
  {
    /* ------------------------------------------------------------------ *
     *  次世代型FDE実践者養成講座（2026-12-05 追加）
     *
     *  ★なぜこの言葉を見張るか
     *    「Claude Code 研修」は、2026-12-05 に実際に検索して調べたところ
     *    専業が6社並んでいました（claudecode.co.jp・aidd.jp・Proskill・
     *    claude-code-lab.com・Generative Agents・Uravation）。
     *    正面から取りに行っても、当面は順位が付きません。
     *    一方この言い方は、当社以外に使っている会社が1社もありません。
     *    探す人の数は少ないですが、探した人は必ず当社に行き着きます。
     *
     *  ★似た言葉との違い（取り違えないこと）
     *    fde-academy-lp.html が名乗っているのは「次世代型FDE養成講座」で、
     *    こちらは「実践者」が入った別の言葉です。12週間の養成講座と、
     *    12時間の短期の講座という、別のものを指しています。
     * ------------------------------------------------------------------ */
    url: 'https://fde-course.trustep-japan.co.jp/',
    q: '次世代型FDE実践者養成講座',
    /* claude-training-lp.html はリンクの文字を
       「Claude Code 実践講座（少人数オンライン）のご案内を見る」にしています。
       法人研修のページで長い講座名を出すと読みにくいため、ここは外しています。 */
    inboundFrom: [
      'index.html',
      'services.html',
      'fde-academy-lp.html'
    ]
  },
  {
    /* Top Seller Unlock（営業職特化型オンラインサロン・2026-12-24 追加）
       サービス一覧とトップからは外し、Top Seller Advance のページに紐づけました。
       ここが消えると、サロンへの主な入口が無くなります。 */
    url: 'https://top-seller-unlock-lp.vercel.app/',
    q: 'Top Seller Unlock',
    inboundFrom: ['top-seller-advance-lp.html']
  }

];

/* ------------------------------------------------------------------ *
 *  言葉の見つけ方をそろえる
 *  「AI OEM」「AI　OEM」「ai oem」を同じものとして数えるための下ごしらえ。
 *  全角の空白・連続した空白・改行を、半角1つの空白にそろえます。
 * ------------------------------------------------------------------ */
export const normalize = (s) =>
  String(s)
    .replace(/　/g, ' ')
    .replace(/\s+/g, ' ')
    .toUpperCase();

/* HTMLから、読み手の目に入る文字だけを取り出す */
export const visibleText = (html) =>
  normalize(
    String(html)
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<!--[\s\S]*?-->/g, ' ')
      .replace(/<[^>]+>/g, ' ')
  );

/* ───────────────────────────────────────────────────────────
   検索の管理の画面（Google Search Console）の登録を保つための控え。

   この2つのどちらかが消えると、会社サイトの登録が外れて検索の数字が取れなくなります。
   数字はさかのぼって取れないので、消えたまま公開しないようにここで止めます。
   登録をやり直して値が変わったときは、この控えも直してください。
   （この値は秘密ではありません。見られても困らないものです）
   2026-12-05 に控えました。
   ─────────────────────────────────────────────────────────── */
/* ------------------------------------------------------------------ *
 *  問い合わせの受け口の台帳（contactGuards・2026-12-06 追加）
 *
 *  ★なぜ要るか
 *    2026-12-04 に、募集ページ（fde-engineer-lp.html）へ相談の受け口を
 *    足しました。それまでこのページでできることは「登録する」か
 *    「帰る」かの二択で、登録にはパスワードの作成と自己紹介が要ります。
 *    少し興味がある方が、そこまでやらずに帰られていました。
 *
 *    その受け口が、2026-12-06 に見たら消えていました。
 *    ページの生成元（tools/build-fde-engineer-lp.mjs）を動かす作業が
 *    あり、生成元に入っていなかったため、作り直しで丸ごと消えました。
 *    手元も公開先も、気づかないまま受け口の無い状態になっていました。
 *
 *  ★この台帳がすること
 *    「このページには、この受け口が必ずある」ことを公開のたびに確かめます。
 *    欠けていたら公開を止めます。
 *
 *  ★足すときの決まり
 *    ページを作り直しても残るよう、受け口は必ず生成元に入れてください。
 *    できあがったHTMLを手で直すと、次の作り直しで消えます。
 * ------------------------------------------------------------------ */
export const contactGuards = [
  {
    ページ: 'fde-engineer-lp.html',
    受け口: '業務委託（FDEパートナー）のご相談フォーム',
    /* lead-form.js が無いと、送信ボタンで画面が生の応答へ飛びます
       （2026-12-06 に実際に起きました）。目印に入れて見張ります。 */
    必要な文字: ['tjf_fde_engineer', 'send-mail.php', 'value="fde-engineer"', 'lead-form.js'],
    生成元: 'tools/build-fde-engineer-lp.mjs'
  },
  {
    ページ: 'homepage-seisaku.html',
    受け口: 'ホームページ・LP制作のご相談フォーム',
    必要な文字: ['send-mail.php', 'value="homepage-seisaku"', 'lead-form.js'],
    生成元: '（生成元なし・HTMLを直接直す）'
  },
  {
    ページ: 'ai-douga-seisaku.html',
    受け口: 'AI動画制作のご相談フォーム',
    必要な文字: ['send-mail.php', 'value="ai-douga-seisaku"', 'lead-form.js'],
    生成元: '（生成元なし・HTMLを直接直す）'
  },
  {
    ページ: 'mitsumori-seikyu-jidoka.html',
    受け口: '見積書・請求書の自動化のご相談フォーム',
    必要な文字: ['send-mail.php', 'value="mitsumori-seikyu-jidoka"', 'lead-form.js'],
    生成元: '（生成元なし・HTMLを直接直す）'
  },
  {
    ページ: 'shagai-web-tantou.html',
    受け口: '社外Web担当のご相談フォーム',
    必要な文字: ['send-mail.php', 'value="shagai-web-tantou"', 'lead-form.js'],
    生成元: '（生成元なし・HTMLを直接直す）'
  },
  {
    ページ: 'ai-kensaku-taisaku.html',
    受け口: 'AI検索対策のご相談フォーム',
    必要な文字: ['send-mail.php', 'value="ai-kensaku-taisaku"', 'lead-form.js'],
    生成元: '（生成元なし・HTMLを直接直す）'
  },
  {
    ページ: 'excel-system-ka.html',
    受け口: 'エクセル管理のシステム化のご相談フォーム',
    必要な文字: ['send-mail.php', 'value="excel-system-ka"', 'lead-form.js'],
    生成元: '（生成元なし・HTMLを直接直す）'
  },
  {
    ページ: 'system-hikitsugi.html',
    受け口: 'システムの引き継ぎ・改修のご相談フォーム',
    必要な文字: ['send-mail.php', 'value="system-hikitsugi"', 'lead-form.js'],
    生成元: '（生成元なし・HTMLを直接直す）'
  },
  {
    ページ: 'shanai-ai-kouchiku.html',
    受け口: '社内AIの構築のご相談フォーム',
    必要な文字: ['send-mail.php', 'value="shanai-ai-kouchiku"', 'lead-form.js'],
    生成元: '（生成元なし・HTMLを直接直す）'
  },
  {
    ページ: 'juchu-zaiko.html',
    受け口: '受注管理システムの開発のご相談フォーム',
    必要な文字: ['send-mail.php', 'value="juchu-zaiko"', 'lead-form.js'],
    生成元: '（生成元なし・HTMLを直接直す）'
  },
  {
    ページ: 'eigyo-kanri.html',
    受け口: '営業管理システムの構築のご相談フォーム',
    必要な文字: ['send-mail.php', 'value="eigyo-kanri"', 'lead-form.js'],
    生成元: '（生成元なし・HTMLを直接直す）'
  },
  {
    ページ: 'tenken-app.html',
    受け口: '点検アプリの開発のご相談フォーム',
    必要な文字: ['send-mail.php', 'value="tenken-app"', 'lead-form.js'],
    生成元: '（生成元なし・HTMLを直接直す）'
  },
  {
    ページ: 'koji-genka.html',
    受け口: '工事原価管理システムの開発のご相談フォーム',
    必要な文字: ['send-mail.php', 'value="koji-genka"', 'lead-form.js'],
    生成元: '（生成元なし・HTMLを直接直す）'
  },
  {
    ページ: 'haisha-system.html',
    受け口: '配車システムの構築のご相談フォーム',
    必要な文字: ['send-mail.php', 'value="haisha-system"', 'lead-form.js'],
    生成元: '（生成元なし・HTMLを直接直す）'
  },
  {
    ページ: 'ax-shien.html',
    受け口: '中小企業のAX支援のご相談フォーム',
    必要な文字: ['send-mail.php', 'value="ax-shien"', 'lead-form.js'],
    生成元: '（生成元なし・HTMLを直接直す）'
  },
  {
    ページ: 'zenkoku.html',
    受け口: '全国対応のシステム開発のご相談フォーム',
    必要な文字: ['send-mail.php', 'value="zenkoku"', 'lead-form.js', 'name="prefecture"'],
    生成元: '（生成元なし・HTMLを直接直す）'
  },
  {
    ページ: 'shoryokuka-hojokin.html',
    受け口: '省力化補助金でシステム開発のご相談フォーム',
    必要な文字: ['send-mail.php', 'value="shoryokuka-hojokin"', 'lead-form.js'],
    生成元: '（生成元なし・HTMLを直接直す）'
  },
  {
    ページ: 'system-iraisho.html',
    受け口: '依頼書つきのシステム開発のご相談フォーム',
    必要な文字: ['send-mail.php', 'value="system-iraisho"', 'lead-form.js', 'id="irGo"', 'name="budget"'],
    生成元: '（生成元なし・HTMLを直接直す）'
  },
  {
    ページ: 'fde-academy-lp.html',
    受け口: '無料の個別説明会のお申し込みフォーム',
    必要な文字: ['send-mail.php', 'value="fde-academy"'],
    生成元: '（生成元なし・HTMLを直接直す）'
  }
];

export const searchConsoleGuards = [
  {
    種類: 'タグ',
    ページ: 'index.html',
    値: '-bm3sL6h5Ul9fT63LxjEj9GtB35vdFNFFYFD06EAgKE'
  },
  {
    種類: 'ファイル',
    ページ: 'googled4445c48140b6f75.html',
    値: 'googled4445c48140b6f75.html'
  }
];
