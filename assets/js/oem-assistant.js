/* ============================================================================
 *  TRUSTEP JAPAN - AI OEMのご案内ページ・AIアシスト（チャット）
 *  (assets/js/oem-assistant.js)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 * ----------------------------------------------------------------------------
 *  ★このファイルは手で直さないこと。次の生成で消えます。
 *    受け答えは tools/oem-assistant-data.mjs を直し、
 *    node tools/build-oem-assistant.mjs を実行してください。
 *
 *  ★どう動くか（大事なところ）
 *    ・答えは、このファイルの中に書いてある 30 件からお返しします。
 *      外のAIに問い合わせることはありません。通信は発生せず、費用もかかりません。
 *    ・答えの文は、ページ本文（よくあるご質問・言葉の説明）から引いています。
 *      ページを直して作り直せば、こちらの答えも一緒に変わります。
 *    ・仕入れの率や金額は答えません（お打ち合わせの場でお伝えする約束）。
 *      組み立てる側が、率・万円・割の表記を見つけたら書き出しを止めます。
 *    ・分からないご質問には、分かったふりをせず、お問い合わせへご案内します。
 *    ・「資料を受け取る」を押すと、お申し込みフォームへ移り、
 *      それまでのご質問をご質問欄に写します（送信はしません）。
 *
 *  書き出し: 2026-11-28
 * ==========================================================================*/
(function () {
  'use strict';
  if (typeof document === 'undefined') return;

  /* 受け答えの一覧（tools/oem-assistant-data.mjs から） */
  var INTENTS = [
    {
      "id": "greet",
      "k": [
        "こんにちは",
        "はじめまして",
        "はじめて",
        "よろしく",
        "おはよう",
        "こんばんは",
        "hello",
        "どうも"
      ],
      "a": "こんにちは。<strong>AI OEM（FDE OEM）</strong>のご案内ページのAIアシストです。<br>仕組み・ブランドの扱い・仕入れの考え方・始めるまでの流れまで、気になるところからお聞きください。"
    },
    {
      "id": "what-is-ai-oem",
      "k": [
        "AI OEMとは",
        "AIOEMとは",
        "OEMとは",
        "OEMって",
        "どういう仕組み",
        "どんな仕組み",
        "仕組みを知りたい",
        "概要",
        "ざっくり"
      ],
      "a": "<strong>AI OEMとは、AIを使って開発した業務システムを、作った会社の名前を出さず、販売する会社の名前（ブランド）でお客様へご提供する形です。</strong><br>ふつうのOEMは、できあがった同じ製品に、別の会社の名前を付けて売る形です。AI OEMでは、お納めするものがお客様ごとに違います。業務のお聞き取りから画面の設計、開発、納品後の保守までを、作る側がまとめて引き受けます。販売する会社様は、お客様との関係と窓口だけをお持ちいただきます。社内に技術者を置いていただく必要はありません。"
    },
    {
      "id": "what-is-fde",
      "k": [
        "FDEとは",
        "FDEって",
        "FDEの略",
        "フォワード",
        "forward deployed",
        "エンジニアが現場"
      ],
      "a": "<strong>FDEとは Forward Deployed Engineer（フォワード・デプロイド・エンジニア）の略で、お客様の現場に入り、そこで使うものをその場で作る技術者のことです。</strong><br>仕様書を受け取ってから作り始めるのではなく、業務を見ながら作り、見せながら直していきます。何が要るのかをお客様自身が言葉にできない場合でも、形にできるのがこの進め方の利点です。当社はこの進め方でAI業務システムを開発しています。"
    },
    {
      "id": "what-is-fde-oem",
      "k": [
        "FDE OEMとは",
        "FDEOEMとは",
        "FDE OEMって"
      ],
      "a": "<strong>FDE OEMとは、この現場に入って作る進め方（FDE）そのものを、御社の名前でお客様にご提供いただく形です。</strong><br>当社の技術者は、御社の技術担当という立場でお客様の打ち合わせに同席できます。逆に、一切出ずに書面だけでやり取りする形も選べます。お客様から見えるのは最初から最後まで御社だけで、当社の名前は出ません。案件ごとに、どちらの形にするかを御社がお決めいただけます。"
    },
    {
      "id": "vs-jutaku",
      "k": [
        "受託開発",
        "ホワイトラベル",
        "white label",
        "下請け",
        "再委託",
        "何が違う",
        "ちがい",
        "違いは"
      ],
      "a": "受託開発は、作る会社の名前でお客様とご契約する形です。AI OEMでは、ご契約もご請求も販売する会社様の名前で行い、作る側は名前を出しません。ホワイトラベルは、できあがった同じ製品に別の名前を付けて売る形を指すことが多い言葉です。AI OEMでは、お納めするものがお客様ごとに違い、業務のお聞き取りから設計までを作る側が引き受けます。"
    },
    {
      "id": "vs-dairiten",
      "k": [
        "紹介代理店",
        "代理店",
        "紹介料",
        "紹介との違い",
        "どっちがいい",
        "どちらがいい",
        "比べたい",
        "比較"
      ],
      "a": "表に出る名前と、お客様とのご契約が違います。紹介代理店は、お客様を当社に引き合わせていただく形で、ご契約もご請求も当社が行い、御社には紹介料をお支払いします。OEMは、ご契約もご請求も御社の名前で、収入は販売価格と仕入れの差になります。<br>3つの形（OEM・紹介代理店・加盟）を1枚で比べられるページもあります。<br><a href=\"/fde-compare.html\">3つの形を1枚で比べる（30秒の診断つき）</a>"
    },
    {
      "id": "vs-fc",
      "k": [
        "フランチャイズ",
        "加盟",
        "GROW",
        "ぐろう"
      ],
      "a": "フランチャイズ加盟（TRUSTEP GROW）は、当社の仕組みと看板ごと使って、ご自身の事業として立ち上げていただく形です。<br>OEMは、御社がすでにお持ちのお客様に、<strong>御社の商品として</strong>お出しいただく形です。看板は御社のままです。<br><a href=\"/grow/\">TRUSTEP GROW（フランチャイズ加盟）のご案内を見る</a>"
    },
    {
      "id": "brand",
      "k": [
        "社名",
        "名前が出",
        "バレ",
        "ばれ",
        "ロゴ",
        "ブランド",
        "白地",
        "伝わって",
        "知られ",
        "名前は出",
        "表に出"
      ],
      "a": "ないように取り決めます。システムの画面、ご提案資料、お見積書、マニュアル、お問い合わせの返信まで御社の名前でお出しします。当社からお客様へ直接ご連絡することもありません。万一のときのために、秘密保持と名前の扱いを覚書で先に定めます。"
    },
    {
      "id": "hikinuki",
      "k": [
        "引き抜き",
        "引抜",
        "横取り",
        "直接契約",
        "直取引",
        "奪われ",
        "取られ",
        "秘密保持",
        "NDA"
      ],
      "a": "OEMでお納めしたお客様に、当社から直接ご契約をお持ちかけすることはありません。<strong>覚書で定めます</strong>。<br>お客様の情報と、御社の商流についての秘密保持も、書面で取り交わします。御社のお客様のお名前を、当社の実績として外に出すこともありません。"
    },
    {
      "id": "no-engineer",
      "k": [
        "技術者",
        "エンジニア",
        "採用",
        "プログラ",
        "開発者",
        "社内に人",
        "人がいない",
        "知識がない",
        "未経験",
        "できるか不安"
      ],
      "a": "お請けできます。設計・開発・テスト・導入・納品後の保守まで当社が行います。御社にしていただくのは、お客様の窓口と、困りごとを分かる範囲でお知らせいただくことだけです。専門の言葉で整理していただく必要はありません。"
    },
    {
      "id": "doseki",
      "k": [
        "同席",
        "同行",
        "お客様との打ち合わせ",
        "打ち合わせに出",
        "打ち合わせに来",
        "商談に出",
        "商談に来",
        "一緒に行",
        "代わりに話",
        "技術担当",
        "客先"
      ],
      "a": "可能です。御社の技術担当という立場で同席します。逆に、一切出ずに書面だけでやり取りする形も選べます。案件ごとに御社がお決めいただけます。"
    },
    {
      "id": "yakuwari",
      "k": [
        "役割",
        "分担",
        "何をすれば",
        "うちは何",
        "弊社は何",
        "やること",
        "手間",
        "負担"
      ],
      "a": "御社にしていただくのは、大きく3つだけです。<br>① お客様の窓口になっていただく（ご契約・ご請求を含みます）<br>② お客様の困りごとを、分かる範囲でお知らせいただく<br>③ 当社の見積と期間を、御社の価格でお客様にご提示いただく<br>業務のお聞き取りの整理、デモの作成、画面の設計、開発、テスト、導入、操作のご説明、納品後の不具合対応、業務が変わったときの直しは、<strong>当社が行います</strong>。<span class=\"oc-note\">専門の言葉で整理していただく必要はありません。</span>"
    },
    {
      "id": "cost",
      "k": [
        "費用",
        "料金",
        "いくら",
        "金額",
        "価格",
        "コスト",
        "仕入れ",
        "仕入れの条件",
        "卸値",
        "掛け率",
        "原価",
        "初期費用",
        "加盟金",
        "支払",
        "月額"
      ],
      "a": "当社のAIシステム開発は<strong>月額制</strong>です。OEMでも同じ形で、当社から御社への仕入れを月額でいただきます。<br>具体的な仕入れの額と、お支払いの時期・方法は、お打ち合わせの場でお伝えします。オンラインで45分、費用はかかりません。その場でのお申し込みはお願いしません。<br><strong>お客様への販売価格は、御社がお決めになります。</strong>当社が申し上げるのは、当社への仕入れの額までです。<br><a href=\"#apply\" data-oc-cta>OEMの資料を受け取る（約30秒）</a>"
    },
    {
      "id": "hanbai-kakaku",
      "k": [
        "販売価格",
        "売値",
        "いくらで売",
        "うちで決め",
        "値段は自由",
        "価格は自由",
        "利益"
      ],
      "a": "御社がお決めになります。当社が申し上げるのは、当社への仕入れの額までです。販売価格について当社が口を出すことはありません。"
    },
    {
      "id": "minimum",
      "k": [
        "最低",
        "ノルマ",
        "何件から",
        "1件から",
        "一件から",
        "件数",
        "年間",
        "縛り",
        "しばり",
        "違約"
      ],
      "a": "ありません。1案件からお請けします。続けてご発注いただく約束も不要です。1件もない期間があっても、費用が発生することも、取り決めが終了することもありません。"
    },
    {
      "id": "kaiyaku",
      "k": [
        "解約",
        "やめ",
        "止め",
        "途中で",
        "続かなかった",
        "在庫",
        "残債"
      ],
      "a": "お客様が月額のご利用をお止めになった月から、当社への仕入れも終わります。御社に在庫や残りのお支払いが残る形ではありません。"
    },
    {
      "id": "facts",
      "k": [
        "条件を知りたい",
        "条件だけ",
        "まとめて",
        "一覧",
        "ポイント",
        "要点"
      ],
      "a": "ページでお出ししている条件は、この4つです。<br><strong>表に出る名前：御社</strong>　／　<strong>初期費用：0円</strong>　／　<strong>最低件数：なし</strong>　／　<strong>当社の役割：開発と保守</strong><br>仕入れの具体的な額と、お支払いの時期・方法は、お打ち合わせの場でお伝えします。オンラインで45分、費用はかかりません。<br><a href=\"#apply\" data-oc-cta>OEMの資料を受け取る（約30秒）</a>"
    },
    {
      "id": "source",
      "k": [
        "ソースコード",
        "ソース",
        "著作権",
        "権利",
        "知的財産",
        "データはもら",
        "コードはもら"
      ],
      "a": "案件の形によって変わります。お渡しできる形もありますし、保守を当社が続ける前提でお渡ししない形もあります。ご発注の前に、覚書で先に定めます。"
    },
    {
      "id": "dokusen",
      "k": [
        "独占",
        "他社にも",
        "同じ地域",
        "同じ業種",
        "バッティング",
        "競合",
        "テリトリー",
        "エリアは"
      ],
      "a": "案件の形によって変わります。地域や業種を区切ってお出しする形も、区切らない形もあります。どちらをご希望かをお伺いし、覚書で定めます。このページでお約束はしておりません。"
    },
    {
      "id": "offer",
      "k": [
        "何が作れ",
        "どんなシステム",
        "何を作",
        "できること",
        "どこまで",
        "もらえるもの",
        "資料のひな形",
        "マニュアル",
        "デモ"
      ],
      "a": "御社の名前でお出しいただけるものは、システムそのものだけではありません。<br>・<strong>オーダーメイドの業務システム</strong><br>・<strong>契約前の無料デモ</strong><br>・<strong>すでに形になっているシステム</strong><br>・<strong>ご提案資料・お見積書のひな形</strong><br>・<strong>操作のご説明とマニュアル</strong><br>・<strong>納品後の保守とお問い合わせ対応</strong><span class=\"oc-note\">ご提案資料とお見積書のひな形は、御社のロゴと社名を入れた状態でお渡しします。</span>"
    },
    {
      "id": "gyoushu",
      "k": [
        "業種",
        "業界",
        "対応でき",
        "受けられ",
        "お願いできる",
        "断られ",
        "医療",
        "介護",
        "建設",
        "製造",
        "運送",
        "不動産",
        "士業",
        "小売",
        "飲食"
      ],
      "a": "ほとんどありません。建設・製造・卸売・運送・不動産・医療・介護・士業・人材・小売・飲食など、幅広い業種でお請けしています。ただし、人の生命や安全に直接かかわるものや、資格をお持ちの事務所でなければお出しできない書類が成果物になるものは、お受けできる形をご相談のうえで決めます。"
    },
    {
      "id": "who",
      "k": [
        "向いて",
        "合うか",
        "うちでも",
        "弊社でも",
        "どんな会社",
        "対象",
        "ベンダー",
        "制作会社",
        "広告",
        "印刷",
        "コンサル",
        "商社",
        "販売店"
      ],
      "a": "共通しているのは、<strong>お客様との関係はすでにあるのに、作る手段がない</strong>ことです。<br>・ITベンダー・システム販売店<br>・Web制作・広告・印刷<br>・業務機器・ソフトの販売店<br>・コンサルティング会社<br>・士業法人<br>・業種に強い専門商社・メーカー<span class=\"oc-note\">御社のお仕事との相性は、お打ち合わせで現在の商流を伺ったうえでご説明します。</span>"
    },
    {
      "id": "flow",
      "k": [
        "流れ",
        "手続き",
        "ステップ",
        "進め方",
        "始め方",
        "どうすれば",
        "どれくらいかか",
        "期間",
        "いつから",
        "納期"
      ],
      "a": "お申し込みから1件目のお納めまでは、6段階です。<br><strong>01</strong> このページからお申し込み（当日〜1営業日）<br><strong>02</strong> 条件のご説明（45分・オンライン）（45分）<br><strong>03</strong> 覚書の取り交わし（数日）<br><strong>04</strong> 資料とひな形のお渡し（数日）<br><strong>05</strong> 1件目のご相談（数日〜2週間）<br><strong>06</strong> ご成約・開発・お納め（1ヶ月〜）<br>まずは01のお申し込みからです。<a href=\"#apply\" data-oc-cta>OEMの資料を受け取る（約30秒）</a>"
    },
    {
      "id": "setsumei",
      "k": [
        "説明を聞",
        "話を聞",
        "打ち合わせ",
        "面談",
        "オンライン",
        "45分",
        "zoom",
        "meet",
        "何を話す"
      ],
      "a": "条件のご説明は<strong>オンラインで45分</strong>です。仕入れの形、お支払いの時期、ブランドの扱い、権利の扱いをご説明します。<br><strong>その場でのお申し込みはお願いしません。</strong>この時点でのお断りに費用はかかりません。<br><a href=\"#apply\" data-oc-cta>OEMの資料を受け取る（約30秒）</a>"
    },
    {
      "id": "area",
      "k": [
        "地域",
        "地方",
        "全国",
        "東京以外",
        "遠方",
        "出張",
        "場所",
        "どこの会社",
        "近く",
        "県外",
        "田舎",
        "地元",
        "北海道",
        "青森",
        "岩手",
        "宮城",
        "秋田",
        "山形",
        "福島",
        "茨城",
        "栃木",
        "群馬",
        "埼玉",
        "千葉",
        "東京",
        "神奈川",
        "新潟",
        "富山",
        "石川",
        "福井",
        "山梨",
        "長野",
        "岐阜",
        "静岡",
        "愛知",
        "三重",
        "滋賀",
        "京都",
        "大阪",
        "兵庫",
        "奈良",
        "和歌山",
        "鳥取",
        "島根",
        "岡山",
        "広島",
        "山口",
        "徳島",
        "香川",
        "愛媛",
        "高知",
        "福岡",
        "佐賀",
        "長崎",
        "熊本",
        "大分県",
        "大分市",
        "宮崎",
        "鹿児島",
        "沖縄",
        "名古屋",
        "横浜",
        "神戸",
        "札幌",
        "仙台",
        "博多",
        "那覇",
        "金沢"
      ],
      "a": "お請けできます。全国47都道府県に対応しており、どちらの地域でも条件は同じです。条件のご説明、業務のお聞き取り、デモのご確認、開発中のやり取り、納品後のご相談まで、すべてオンラインで進められます。ご要望に応じて訪問も承ります。当社は東京都千代田区に本社、茨城県龍ケ崎市に営業所がありますが、お近くである必要はありません。"
    },
    {
      "id": "online",
      "k": [
        "オンラインだけ",
        "オンラインで完結",
        "対面",
        "会わないと",
        "リモート",
        "来社",
        "訪問"
      ],
      "a": "進められます。お客様との打ち合わせに当社が同席する場合も、オンラインでご一緒できます。画面のご確認は、実際に動くものをお見せしながら行います。操作のご説明とマニュアルのお渡しもオンラインで行えます。対面でなければ進まない工程はありません。"
    },
    {
      "id": "company",
      "k": [
        "どこの会社が作",
        "運営",
        "会社概要",
        "実績",
        "何社",
        "信頼",
        "代表",
        "沿革",
        "大丈夫か"
      ],
      "a": "開発を担当するのは<strong>TRUSTEP JAPAN株式会社</strong>（東京都千代田区九段南）です。<br>システム開発の実績は200件以上、経営支援は400社以上、補助金の申請支援は1,000社以上。国の認定支援機関です。<br><span class=\"oc-note\">OEMでお納めしたお客様のお名前を、当社の実績として外に出すことはありません。</span>"
    },
    {
      "id": "read",
      "k": [
        "記事",
        "読みたい",
        "資料を見",
        "詳しい説明",
        "もっと知りたい",
        "参考"
      ],
      "a": "お決めになる前に読んでおくと分かる記事を、ページの下にまとめています。よく読まれているのはこの3つです。<br>・<a href=\"/blog/2026-11-23-ai-oem-toha.html\">AI OEMの始め方（技術者を採用せずに自社ブランドで売る）</a><br>・<a href=\"/blog/2026-11-23-ai-oem-kaisha-erabikata.html\">AI OEMの会社の選び方（任せる相手を7つの点で見る）</a><br>・<a href=\"/blog/2026-11-23-ai-oem-keiyaku-kimeru-koto.html\">AI OEMの契約で、先に決めておく6つのこと</a>"
    },
    {
      "id": "contact",
      "k": [
        "相談",
        "問い合わせ",
        "連絡",
        "電話",
        "メール",
        "申し込み",
        "申込",
        "資料",
        "担当者",
        "人と話"
      ],
      "a": "お申し込みは、このページの下のフォームから約30秒です。必須は4項目だけです。<br><strong>お申し込みをもってOEMの取り決めが成立するものではありません。</strong>条件をご説明したうえで、お決めいただけます。ご返信は原則1営業日以内です。<br><a href=\"#apply\" data-oc-cta>OEMの資料を受け取る（約30秒）</a><span class=\"oc-note\">お急ぎのときは 03-6869-5250（平日 9:00〜18:00）へお電話ください。</span>"
    },
    {
      "id": "thanks",
      "k": [
        "ありがとう",
        "感謝",
        "助かり",
        "わかりました",
        "わかった",
        "了解",
        "なるほど"
      ],
      "a": "ありがとうございます。ほかに気になる点があれば、どうぞお聞きください。<br>仕入れの具体的な条件や、御社の商流に合うかどうかは、お打ち合わせで個別にご説明します。"
    }
  ];
  var QUICK = ["AI OEMとは？","仕入れの条件を知りたい","技術者がいなくても大丈夫？","当社名は出ませんか？","始めるまでの流れ","資料を受け取りたい"];
  var GREETING = "こんにちは。<strong>AI OEM（FDE OEM）</strong>のご案内ページのAIアシストです。<br>仕組み・ブランドの扱い・仕入れの考え方・始めるまでの流れまで、気になるところからお聞きください。<span class=\"oc-note\">仕入れの具体的な額など、条件の確定したご案内はお打ち合わせの場で行います。</span>";
  var FALLBACK = "ご質問ありがとうございます。その点は、御社の商流を伺ったうえで担当者から直接お答えしたほうが確実です。<br><a href=\"#apply\" data-oc-cta>OEMの資料を受け取る（約30秒）</a><span class=\"oc-note\">お急ぎのときは 03-6869-5250（平日 9:00〜18:00）へお電話ください。</span>";

  var ready = function (cb) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', cb, { once: true });
    else cb();
  };

  ready(function init() {
    if (document.getElementById('ocToggle')) return;

    var styleEl = document.createElement('style');
    styleEl.id = 'oem-assistant-css';
    styleEl.textContent = ".oc-toggle{position:fixed;right:22px;bottom:22px;z-index:96;width:68px;height:68px;border-radius:50%;border:0;cursor:pointer;background:radial-gradient(120% 120% at 30% 20%,#1b3a68 0%,#0d1f3c 60%,#081529 100%);box-shadow:0 14px 34px rgba(5,14,30,.5),inset 0 0 0 2px rgba(232,199,106,.55);color:#e8c76a;display:grid;place-items:center;transition:transform .3s cubic-bezier(.22,1,.36,1),box-shadow .3s ease,bottom .3s ease;animation:ocPulse 3s ease-in-out infinite,ocFloat 4.2s ease-in-out infinite;}.oc-toggle:hover{transform:translateY(-4px) scale(1.06);}.oc-toggle:focus-visible{outline:3px solid #e8c76a;outline-offset:3px;}.oc-toggle svg{width:34px;height:34px;stroke:#e8c76a;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;}.oc-toggle .oc-eye{fill:#e8c76a;stroke:none;animation:ocBlink 4.6s ease-in-out infinite;}.oc-toggle .oc-eye.r{animation-delay:.14s;}.oc-toggle .oc-tip{fill:#f6e3a8;stroke:none;animation:ocTip 1.7s ease-in-out infinite;}@keyframes ocBlink{0%,42%,46%,100%{opacity:1;transform:scaleY(1);}44%{opacity:.35;transform:scaleY(.1);}}@keyframes ocTip{0%,100%{opacity:.5;}50%{opacity:1;filter:drop-shadow(0 0 6px #e8c76a);}}@keyframes ocFloat{0%,100%{transform:translateY(0);}50%{transform:translateY(-5px);}}@keyframes ocPulse{0%,100%{box-shadow:0 14px 34px rgba(5,14,30,.5),inset 0 0 0 2px rgba(232,199,106,.55),0 0 0 0 rgba(232,199,106,.45);}50%{box-shadow:0 14px 34px rgba(5,14,30,.5),inset 0 0 0 2px rgba(232,199,106,.75),0 0 0 15px rgba(232,199,106,0);}}.oc-toggle.is-open{animation:none;}.oc-toggle.is-open svg.oc-ico-bot{display:none;}.oc-toggle:not(.is-open) svg.oc-ico-close{display:none;}.oc-badge{position:absolute;top:-3px;right:-3px;min-width:20px;height:20px;border-radius:10px;background:linear-gradient(135deg,#e8c76a,#c69b3f);color:#20170a;font-size:11px;font-weight:900;display:grid;place-items:center;box-shadow:0 3px 9px rgba(0,0,0,.35);padding:0 5px;}.oc-toggle.is-open .oc-badge{display:none;}.oc-label{position:fixed;right:100px;bottom:36px;z-index:96;cursor:pointer;background:linear-gradient(135deg,rgba(13,31,60,.97),rgba(20,47,85,.97));border:1px solid rgba(232,199,106,.5);border-radius:14px;padding:9px 15px;color:#f0f4fa;font-size:13px;font-weight:600;letter-spacing:.02em;box-shadow:0 12px 30px rgba(0,0,0,.38);white-space:nowrap;display:flex;align-items:center;gap:8px;font-family:\"Noto Sans JP\",sans-serif;transition:bottom .3s ease;animation:ocLabelIn .7s cubic-bezier(.22,1,.36,1) 1.1s backwards,ocLabelBob 3.6s ease-in-out 2.4s infinite;}.oc-label::after{content:\"\";position:absolute;right:-7px;top:50%;transform:translateY(-50%) rotate(45deg);width:12px;height:12px;background:rgba(20,47,85,.97);border-right:1px solid rgba(232,199,106,.5);border-top:1px solid rgba(232,199,106,.5);}.oc-label .oc-dot{width:8px;height:8px;border-radius:50%;background:#5ad67a;flex-shrink:0;box-shadow:0 0 0 0 rgba(90,214,122,.7);animation:ocDot 1.9s ease-in-out infinite;}@keyframes ocDot{0%,100%{box-shadow:0 0 0 0 rgba(90,214,122,.7);}70%{box-shadow:0 0 0 8px rgba(90,214,122,0);}}.oc-label strong{color:#e8c76a;font-weight:800;}.oc-label .oc-sm{display:block;font-size:10px;color:#9fb3cc;letter-spacing:.1em;margin-top:1px;}@keyframes ocLabelIn{from{opacity:0;transform:translateX(18px) scale(.92);}to{opacity:1;transform:translateX(0) scale(1);}}@keyframes ocLabelBob{0%,100%{transform:translateX(0);}50%{transform:translateX(-4px);}}.oc-panel{position:fixed;right:22px;bottom:100px;z-index:97;width:384px;max-width:calc(100vw - 44px);height:576px;max-height:calc(100vh - 150px);background:linear-gradient(180deg,#0d1f3c 0%,#142f55 100%);border:1px solid rgba(232,199,106,.28);border-radius:20px;box-shadow:0 26px 64px rgba(0,0,0,.52);display:none;flex-direction:column;overflow:hidden;opacity:0;transform:translateY(14px) scale(.98);transition:opacity .3s cubic-bezier(.22,1,.36,1),transform .3s cubic-bezier(.22,1,.36,1),bottom .3s ease;font-family:\"Noto Sans JP\",sans-serif;}.oc-panel.is-open{display:flex;opacity:1;transform:translateY(0) scale(1);}.oc-head{padding:16px 18px;background:linear-gradient(135deg,rgba(232,199,106,.16),rgba(232,199,106,.04));border-bottom:1px solid rgba(232,199,106,.18);display:flex;align-items:center;gap:11px;}.oc-ava{width:40px;height:40px;border-radius:50%;background:linear-gradient(135deg,#e8c76a,#b8893a);display:grid;place-items:center;color:#0d1f3c;font-weight:900;font-size:13px;flex-shrink:0;position:relative;}.oc-ava::after{content:\"\";position:absolute;bottom:1px;right:1px;width:10px;height:10px;border-radius:50%;background:#5ad67a;border:2px solid #0d1f3c;}.oc-ttl{flex:1;min-width:0;}.oc-nm{color:#fff;font-weight:800;font-size:14px;letter-spacing:.02em;}.oc-st{color:#c7b183;font-size:11px;letter-spacing:.04em;margin-top:1px;}.oc-close{background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.14);color:#c3cedd;width:30px;height:30px;border-radius:50%;cursor:pointer;display:grid;place-items:center;font-size:14px;transition:background .2s,color .2s;}.oc-close:hover{background:rgba(232,199,106,.25);color:#fff;}.oc-msgs{flex:1;overflow-y:auto;padding:16px 16px 6px;display:flex;flex-direction:column;gap:10px;scrollbar-width:thin;scrollbar-color:rgba(232,199,106,.35) transparent;}.oc-msgs::-webkit-scrollbar{width:5px;}.oc-msgs::-webkit-scrollbar-thumb{background:rgba(232,199,106,.35);border-radius:3px;}.oc-msg{display:flex;gap:8px;max-width:90%;animation:ocIn .35s cubic-bezier(.22,1,.36,1);}@keyframes ocIn{from{opacity:0;transform:translateY(8px);}to{opacity:1;transform:translateY(0);}}.oc-msg.bot{align-self:flex-start;}.oc-msg.user{align-self:flex-end;flex-direction:row-reverse;}.oc-av{width:27px;height:27px;border-radius:50%;flex-shrink:0;display:grid;place-items:center;font-size:10.5px;font-weight:900;}.oc-msg.bot .oc-av{background:linear-gradient(135deg,#e8c76a,#b8893a);color:#0d1f3c;}.oc-msg.user .oc-av{background:rgba(255,255,255,.14);color:#f0f4fa;border:1px solid rgba(255,255,255,.2);}.oc-bub{padding:11px 14px;border-radius:14px;font-size:13.5px;line-height:1.9;color:#f0f4fa;letter-spacing:.015em;word-wrap:break-word;}.oc-msg.bot .oc-bub{background:rgba(255,255,255,.07);border:1px solid rgba(232,199,106,.18);border-bottom-left-radius:4px;}.oc-msg.user .oc-bub{background:linear-gradient(135deg,rgba(232,199,106,.22),rgba(232,199,106,.1));border:1px solid rgba(232,199,106,.4);border-bottom-right-radius:4px;}.oc-bub strong{color:#f6e3a8;font-weight:800;}.oc-bub a{color:#e8c76a;text-decoration:underline;text-underline-offset:2px;font-weight:700;}.oc-bub a:hover{color:#f6e3a8;}.oc-bub a[data-oc-cta]{display:inline-block;margin-top:8px;background:linear-gradient(135deg,#e8c76a,#c69b3f);color:#20170a;text-decoration:none;font-weight:800;padding:9px 15px;border-radius:10px;font-size:13px;box-shadow:0 5px 14px rgba(232,199,106,.25);transition:transform .2s;}.oc-bub a[data-oc-cta]:hover{transform:translateY(-2px);color:#20170a;}.oc-note{display:block;margin-top:7px;font-size:11.5px;color:#a9b8cc;line-height:1.8;}.oc-typing{display:inline-flex;gap:4px;align-items:center;padding:3px 0;}.oc-typing span{width:6px;height:6px;border-radius:50%;background:#e8c76a;animation:ocBounce 1.2s ease-in-out infinite;}.oc-typing span:nth-child(2){animation-delay:.2s;}.oc-typing span:nth-child(3){animation-delay:.4s;}@keyframes ocBounce{0%,80%,100%{opacity:.3;transform:scale(.8);}40%{opacity:1;transform:scale(1);}}.oc-qr{display:flex;flex-wrap:wrap;gap:6px;padding:6px 16px 11px;border-top:1px dashed rgba(232,199,106,.16);}.oc-qr:empty{display:none;}.oc-qr button{background:rgba(232,199,106,.1);border:1px solid rgba(232,199,106,.36);color:#f1e2bb;font-size:12px;padding:7px 12px;border-radius:16px;cursor:pointer;transition:all .22s;font-family:inherit;}.oc-qr button:hover{background:rgba(232,199,106,.24);border-color:rgba(232,199,106,.65);transform:translateY(-1px);}.oc-form{padding:12px 14px;background:rgba(6,16,33,.6);border-top:1px solid rgba(232,199,106,.16);display:flex;gap:8px;align-items:center;}.oc-form input{flex:1;background:rgba(255,255,255,.07);border:1px solid rgba(232,199,106,.24);border-radius:20px;padding:10px 15px;color:#fff;font-size:16px;font-family:inherit;outline:none;transition:border-color .2s,background .2s;}.oc-form input::placeholder{color:#8398b5;font-size:13px;}.oc-form input:focus{border-color:#e8c76a;background:rgba(255,255,255,.11);}.oc-send{width:38px;height:38px;border-radius:50%;border:0;cursor:pointer;flex-shrink:0;background:linear-gradient(135deg,#e8c76a,#c69b3f);display:grid;place-items:center;transition:transform .2s;box-shadow:0 4px 12px rgba(232,199,106,.3);}.oc-send:hover{transform:translateY(-1px) scale(1.05);}.oc-send svg{width:16px;height:16px;fill:#20170a;stroke:none;}.oc-foot{text-align:center;font-size:10px;color:#8398b5;padding:6px 12px;line-height:1.7;background:rgba(6,16,33,.45);}@media(max-width:860px){.oc-toggle{width:54px;height:54px;right:12px;}.oc-toggle svg{width:27px;height:27px;}.oc-label{right:74px;font-size:12px;padding:7px 11px;}.oc-label .oc-sm{display:none;}.oc-panel{right:8px;left:8px;width:auto;max-width:none;height:calc(100vh - 170px);}}@media(prefers-reduced-motion:reduce){.oc-toggle,.oc-toggle .oc-eye,.oc-toggle .oc-tip,.oc-label,.oc-label .oc-dot,.oc-msg{animation:none !important;}}";
    document.head.appendChild(styleEl);

    var html = ''
      + '<div id="ocLabel" class="oc-label" role="button" tabindex="0" aria-label="AIアシストに質問する">'
      + '<span class="oc-dot" aria-hidden="true"></span>'
      + '<span><strong>AIアシスト</strong>に質問<span class="oc-sm">OEMのご質問にお答えします</span></span>'
      + '</div>'
      + '<button id="ocToggle" class="oc-toggle" aria-label="AIアシストを開く" aria-expanded="false">'
      + '<svg class="oc-ico-bot" viewBox="0 0 48 48" aria-hidden="true">'
      + '<line x1="24" y1="6" x2="24" y2="12"/><circle class="oc-tip" cx="24" cy="5" r="2.4"/>'
      + '<rect x="9" y="12" width="30" height="22" rx="6" ry="6"/>'
      + '<circle class="oc-eye" cx="18" cy="22" r="2.6"/><circle class="oc-eye r" cx="30" cy="22" r="2.6"/>'
      + '<line x1="17" y1="29" x2="31" y2="29" stroke-width="1.6"/>'
      + '<line x1="6" y1="20" x2="6" y2="26"/><line x1="42" y1="20" x2="42" y2="26"/>'
      + '<line x1="20" y1="38" x2="28" y2="38"/><line x1="14" y1="42" x2="34" y2="42"/></svg>'
      + '<svg class="oc-ico-close" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M6 18L18 6"/></svg>'
      + '<span class="oc-badge" aria-hidden="true">1</span>'
      + '</button>'
      + '<div id="ocPanel" class="oc-panel" role="dialog" aria-labelledby="ocTitle" aria-hidden="true">'
      + '<div class="oc-head">'
      + '<div class="oc-ava" aria-hidden="true">AI</div>'
      + '<div class="oc-ttl"><div class="oc-nm" id="ocTitle">AIアシスト（AI OEMのご案内）</div>'
      + '<div class="oc-st">● 自動応答｜OEMのご質問にお答えします</div></div>'
      + '<button id="ocClose" class="oc-close" aria-label="閉じる">✕</button>'
      + '</div>'
      + '<div id="ocMsgs" class="oc-msgs" aria-live="polite"></div>'
      + '<div id="ocQr" class="oc-qr"></div>'
      + '<form id="ocForm" class="oc-form" autocomplete="off">'
      + '<input id="ocInput" type="text" placeholder="ご質問を入力…" aria-label="ご質問を入力" maxlength="200" />'
      + '<button type="submit" class="oc-send" aria-label="送信"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 21l21-9L2 3v7l15 2-15 2z"/></svg></button>'
      + '</form>'
      + '<div class="oc-foot">※ あらかじめ用意した回答による自動応答です。仕入れの条件など、確定したご案内はお打ち合わせの場で行います。</div>'
      + '</div>';

    var root = document.createElement('div');
    root.id = 'oem-assistant-root';
    root.innerHTML = html;
    document.body.appendChild(root);

    var toggle = document.getElementById('ocToggle');
    var panel = document.getElementById('ocPanel');
    var closeBtn = document.getElementById('ocClose');
    var msgs = document.getElementById('ocMsgs');
    var form = document.getElementById('ocForm');
    var input = document.getElementById('ocInput');
    var qrBox = document.getElementById('ocQr');
    var label = document.getElementById('ocLabel');

    /* 伺ったご質問。フォームへ写すときに使う */
    var asked = [];

    function track(name) {
      try {
        if (typeof window.gtag === 'function') {
          window.gtag('event', name, { page_path: location.pathname });
        }
      } catch (e) {}
    }

    /* ----------------------------------------------------------------
     * 言葉の照らし合わせ
     *   大文字小文字、全角半角、空白、記号の違いを先にそろえてから探す。
     *   「ＡＩ　ＯＥＭ」でも「ai oem」でも当たる。
     *
     *   ★カタカナをひらがなに直してはいけない（2026-11-24 に直した失敗）
     *     一度そろえてみたところ、「デモ」が「でも」になり、
     *     「建設業のお客さんでも大丈夫？」が
     *     「デモをお見せできます」の答えに当たってしまいました。
     *     カタカナ語をひらがなでお書きになる方はまずいないので、
     *     そろえないほうが当たりは正確です。
     * ---------------------------------------------------------------- */
    function normalize(s) {
      return String(s || '')
        .replace(/[！-～]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0xfee0); })
        .toLowerCase()
        .replace(/[\s\u3000・、。，．,.!?！？「」『』（）()\u30fc\-_~〜]/g, '');
    }

    /* 助詞を落とす。
       2026-11-24: 「うちの社名は出ちゃいますか？」が
       「社名が出」に当たらず取りこぼしていました。
       お客様は「が」「は」「も」を入れ替えてお書きになるので、
       1回目で当たらなかったときだけ、両方から助詞を落として探し直します。
       （1回目を先に通すので、ふだんの精度は落ちません） */
    function loose(s) {
      return String(s).replace(/[はがをにへともので]/g, '');
    }

    /* 当たった言葉の長さを足していく。長い言葉のほうが強い。 */
    function scoreOf(q, words, strip) {
      var s = 0;
      for (var j = 0; j < words.length; j++) {
        var w = normalize(words[j]);
        if (strip) w = loose(w);
        if (w.length >= 2 && q.indexOf(w) !== -1) s += w.length;
      }
      return s;
    }

    function findIntent(text) {
      var q = normalize(text);
      if (!q) return null;
      var i, sc, best = null, bestScore = 0;

      /* 1回目: 書かれたまま */
      for (i = 0; i < INTENTS.length; i++) {
        sc = scoreOf(q, INTENTS[i].k, false);
        if (sc > bestScore) { bestScore = sc; best = INTENTS[i]; }
      }
      if (bestScore >= 2) return best;

      /* 2回目: 助詞を落として。取り違えを防ぐため、こちらは強く当たったものだけ */
      var q2 = loose(q);
      best = null; bestScore = 0;
      for (i = 0; i < INTENTS.length; i++) {
        sc = scoreOf(q2, INTENTS[i].k, true);
        if (sc > bestScore) { bestScore = sc; best = INTENTS[i]; }
      }
      return bestScore >= 3 ? best : null;
    }

    function esc(s) {
      return String(s).replace(/[&<>"']/g, function (c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
      });
    }

    function addMessage(role, inner) {
      var wrap = document.createElement('div');
      wrap.className = 'oc-msg ' + role;
      var av = document.createElement('div');
      av.className = 'oc-av';
      av.textContent = role === 'bot' ? 'AI' : 'お客様'.charAt(0);
      var bub = document.createElement('div');
      bub.className = 'oc-bub';
      bub.innerHTML = inner;
      wrap.appendChild(av);
      wrap.appendChild(bub);
      msgs.appendChild(wrap);
      msgs.scrollTop = msgs.scrollHeight;
      return bub;
    }

    function addTyping() {
      var wrap = document.createElement('div');
      wrap.className = 'oc-msg bot';
      wrap.id = 'ocTyping';
      wrap.innerHTML = '<div class="oc-av">AI</div><div class="oc-bub">'
        + '<span class="oc-typing"><span></span><span></span><span></span></span></div>';
      msgs.appendChild(wrap);
      msgs.scrollTop = msgs.scrollHeight;
    }
    function removeTyping() {
      var t = document.getElementById('ocTyping');
      if (t) t.parentNode.removeChild(t);
    }

    function renderQuick() {
      qrBox.innerHTML = '';
      QUICK.forEach(function (q) {
        var b = document.createElement('button');
        b.type = 'button';
        b.textContent = q;
        b.addEventListener('click', function () { handleInput(q); });
        qrBox.appendChild(b);
      });
    }

    /* ----------------------------------------------------------------
     * 「資料を受け取る」を押したとき
     *   フォームへ移り、それまでのご質問をご質問欄に写す。
     *   ★すでに書かれている文は上書きしない。送信もしない。
     * ---------------------------------------------------------------- */
    function toForm() {
      var sec = document.getElementById('apply');
      var ta = document.getElementById('tjf_oem-message');
      if (ta && !ta.value && asked.length) {
        /* 長くなりすぎると読みにくいので、直近の6件まで */
        var last = asked.slice(-6);
        ta.value = 'AIアシストでお伺いした内容:\n'
          + last.map(function (a) { return '・' + a; }).join('\n')
          + '\n\n上記について、条件を教えてください。';
      }
      closePanel();
      if (sec && sec.scrollIntoView) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
      else location.hash = '#apply';
      track('oem_chat_cta');
    }

    msgs.addEventListener('click', function (e) {
      var a = e.target.closest ? e.target.closest('a[data-oc-cta]') : null;
      if (!a) return;
      e.preventDefault();
      toForm();
    });

    function handleInput(text) {
      var q = String(text || '').trim();
      if (!q) return;
      addMessage('user', esc(q));
      asked.push(q);
      input.value = '';
      addTyping();
      track('oem_chat_message');
      setTimeout(function () {
        removeTyping();
        var hit = findIntent(q);
        if (hit) {
          addMessage('bot', hit.a);
        } else {
          addMessage('bot', FALLBACK);
          track('oem_chat_nomatch');
          renderQuick();
        }
      }, 480);
    }

    function openPanel() {
      panel.classList.add('is-open');
      panel.setAttribute('aria-hidden', 'false');
      toggle.classList.add('is-open');
      toggle.setAttribute('aria-label', 'AIアシストを閉じる');
      toggle.setAttribute('aria-expanded', 'true');
      if (msgs.childElementCount === 0) {
        addMessage('bot', GREETING);
        renderQuick();
        track('oem_chat_open');
      }
      visibility();
      setTimeout(function () { try { input.focus({ preventScroll: true }); } catch (e) {} }, 320);
    }

    function closePanel() {
      panel.classList.remove('is-open');
      panel.setAttribute('aria-hidden', 'true');
      toggle.classList.remove('is-open');
      toggle.setAttribute('aria-label', 'AIアシストを開く');
      toggle.setAttribute('aria-expanded', 'false');
      visibility();
    }

    toggle.addEventListener('click', function () {
      if (panel.classList.contains('is-open')) closePanel(); else openPanel();
    });
    closeBtn.addEventListener('click', closePanel);
    form.addEventListener('submit', function (e) { e.preventDefault(); handleInput(input.value); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && panel.classList.contains('is-open')) closePanel();
    });

    var openIfClosed = function () { if (!panel.classList.contains('is-open')) openPanel(); };
    label.addEventListener('click', openIfClosed);
    label.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openIfClosed(); }
    });

    /* ----------------------------------------------------------------
     * 置き場所の調整（これが無いと画面下のボタンを隠します）
     *   ・画面下の固定CTAバーが出ているときは、その高さ分だけ上へ逃げる
     *   ・お申し込みフォームが画面に入っている間は引っ込める
     *     （「OEMの資料を受け取る」の送信ボタンに重ねないため）
     *   ・吹き出しは、一度開いたら二度と出さない
     * ---------------------------------------------------------------- */
    var sticky = document.querySelector('[data-tj-sticky]');
    var formBox = document.querySelector('[data-tj-formbox]');
    var formVisible = false;

    function stickyH() {
      if (!sticky || !sticky.classList.contains('is-visible')) return 0;
      return sticky.getBoundingClientRect().height || 0;
    }

    function place() {
      var gap = stickyH();
      var small = window.innerWidth <= 860;
      var base = small ? 12 : 22;
      toggle.style.bottom = (base + gap) + 'px';
      label.style.bottom = (base + gap + 14) + 'px';
      panel.style.bottom = (base + gap + (small ? 62 : 78)) + 'px';
    }

    function visibility() {
      place();
      /* 開いている間は、吹き出しは要らない（本体と二重に出てしまう） */
      if (panel.classList.contains('is-open')) {
        toggle.style.display = '';
        label.style.display = 'none';
        return;
      }
      toggle.style.display = formVisible ? 'none' : '';
      /* 一度やり取りが始まったら、声かけの吹き出しはもう出さない */
      label.style.display = (formVisible || msgs.childElementCount > 0) ? 'none' : '';
    }

    if (formBox && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        for (var i = 0; i < entries.length; i++) formVisible = entries[i].isIntersecting;
        visibility();
      }, { threshold: 0.01 }).observe(formBox);
    }
    if (sticky && typeof MutationObserver === 'function') {
      new MutationObserver(place).observe(sticky, { attributes: true, attributeFilter: ['class'] });
    }
    window.addEventListener('scroll', visibility, { passive: true });
    window.addEventListener('resize', visibility);
    visibility();
  });
})();
