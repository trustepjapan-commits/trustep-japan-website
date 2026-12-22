/**
 * ============================================================================
 *  TRUSTEP JAPAN - 操作動画を撮るデモの一覧
 *  (tools/demo-video-targets.mjs)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 *  当社のテンプレート等に相当する部分の権利は当社に留保されます。
 * ----------------------------------------------------------------------------
 *  撮るデモを増やすときは、ここに1つ足してから
 *    node tools/record-demo-video.mjs <id>
 *  を実行してください。
 *
 *  各項目の意味:
 *    id        … 書き出す動画のファイル名になります
 *    url       … デモの入口
 *    role      … ログイン画面で押す体験用アカウントのボタン名（前方一致）
 *    steps     … 左のメニューを押していく順番
 *                  label  押すメニューの名前
 *                  wait   押したあと待つ時間（ミリ秒）
 *                  pickMonth 月を選ぶ欄があるとき、実績の入っている月へ切り替える
 *    label     … LPに出す見出し
 *    caption   … LPに出す説明文
 *    alt       … 読み上げと検索のための説明文
 * ============================================================================
 */

export const targets = [
  {
    /* 飲食・宿泊業向け。まだ公開していないので、撮るときだけ手元で動かします。
       手順: cd ~/Desktop/新規デモ業界/restaurant-dx && PORT=3977 npm run dev
       （Prisma の部品を3つのデモで共有しているため、撮る前に
         npx prisma generate を restaurant-dx で1回走らせてください） */
    id: 'demo-restaurant',
    url: 'http://localhost:3977',
    publicUrl: 'https://trustep-demo-restaurant.vercel.app',
    role: '店長',
    steps: [
      { label: '予約管理', wait: 2400 },
      { label: '注文管理', wait: 2200 },
      { label: 'メニュー管理', wait: 2200 },
      { label: '顧客管理', wait: 2000 }
    ],
    industry: '飲食・宿泊業', page: 'food-hospitality',
    label: '飲食店の予約・注文・売上管理システム',
    caption:
      'ログインから、ダッシュボード・予約管理・注文管理・メニュー管理・顧客管理まで。本日の予約と来店見込、直近の売上が最初の画面に出ます。',
    alt:
      '飲食店向け予約・注文・売上管理システムのデモを操作している様子。ログインしてダッシュボードを開き、本日の予約件数と来店見込・直近の売上を表示したあと、予約管理・注文管理・メニュー管理・顧客管理の各画面を順に表示している'
  },
  {
    /* 介護・福祉向け。まだ公開していないので、撮るときだけ手元で動かします。
       手順: cd ~/Desktop/kaigo-kiroku-navi && npm run setup && npm run dev （ポート3382） */
    id: 'demo-kaigo',
    url: 'http://localhost:3382',
    publicUrl: 'https://trustep-demo-kaigo-kiroku.vercel.app',
    role: '管理者（施設長）',
    steps: [
      { label: '本日の記録', wait: 2400 },
      { label: '入力漏れ警告', wait: 2200 },
      { label: '加算チェック', wait: 2400 },
      { label: '利用者', wait: 2000 },
      { label: '通所介護計画', wait: 2000 }
    ],
    industry: '介護・福祉', page: 'nursing-care',
    label: '通所介護の記録・加算チェックシステム',
    caption:
      'ログインから、本日の記録・入力漏れ警告・加算チェック・利用者台帳・通所介護計画まで。記録の抜けと、算定できるのに取りこぼしている加算が最初の画面に出ます。',
    alt:
      '通所介護（デイサービス）向け記録・加算チェックシステムのデモを操作している様子。ログインしてダッシュボードを開き、本日の記録・入力漏れ警告・加算チェック・利用者台帳・通所介護計画の各画面を順に表示している'
  },
  {
    /* 不動産・賃貸管理向け。まだ公開していないので、撮るときだけ手元で動かします。
       手順: cd ~/Desktop/chintai-navi && npm run setup && npm run dev （ポート3361） */
    id: 'demo-chintai',
    url: 'http://localhost:3361',
    publicUrl: 'https://trustep-demo-chintai.vercel.app',
    role: '管理者',
    steps: [
      { label: '物件・部屋', wait: 2400 },
      { label: '入居者・契約', wait: 2200 },
      { label: '家賃請求', wait: 2400 },
      { label: '入金消込', wait: 2200 },
      { label: '滞納管理', wait: 2200 },
      { label: 'オーナー送金', wait: 2000 }
    ],
    industry: '不動産・賃貸管理', page: 'realestate',
    label: '賃貸管理の家賃請求・入金消込システム',
    caption:
      'ログインから、物件・部屋、入居者・契約、家賃請求、入金消込、滞納管理、オーナー送金まで。入金の消し込みと滞納の状況が一つの画面でそろいます。',
    alt:
      '賃貸管理会社向け家賃請求・入金消込システムのデモを操作している様子。ログインしてダッシュボードを開き、物件・部屋、入居者・契約、家賃請求、入金消込、滞納管理、オーナー送金の各画面を順に表示している'
  },
  {
    id: 'demo-promox',
    url: 'https://trustep-demo-promox.vercel.app',
    role: '営業管理者',
    steps: [
      { label: '案件', wait: 2200 },
      { label: '顧客', wait: 2000 },
      { label: '見積', wait: 2000 },
      { label: '分析', wait: 2000 }
    ],
    industry: '卸売・商社', page: 'wholesale',
    label: '販促品商社の営業支援AIシステム',
    caption:
      '実際に納品した50画面規模のシステムです。問い合わせの受付から、通話の要約・メーカー選定・提案見積・リピートフォローまでを一元化しています。',
    alt:
      '販促品・ノベルティ商社向け営業支援AIシステムのデモを操作している様子。ログインして案件・顧客・見積・分析の各画面を順に表示し、問い合わせから提案見積までの対応状況が一覧で確認できる'
  },
  {
    id: 'demo-kensetsu',
    url: 'https://trustep-demo-kensetsu.vercel.app',
    role: '経営者・管理者',
    steps: [
      { label: '案件一覧', wait: 2200 },
      { label: '予実管理', wait: 2200, pickMonth: true },
      { label: 'アラート', wait: 1800 },
      { label: '請求・入金', wait: 1800 }
    ],
    industry: '建設業', page: 'construction',
    label: '建設会社の予実管理システム',
    caption:
      'ログインから、ダッシュボード・案件一覧・予実管理・アラート・請求と入金まで。月を切り替えると、予算と実績の数字が入れ替わります。',
    alt:
      '建設会社向け予実管理システムのデモを操作している様子。ログインしてダッシュボードを開き、案件一覧・予実管理・アラート・請求と入金の各画面を順に表示している。予実管理では対象の月を切り替えると、売上・粗利・受注の予算と実績が表示される'
  },
  {
    id: 'demo-shokunin', url: 'https://trustep-demo-shokunin.vercel.app', role: '工事長',
    steps: [{ label: '技能者', wait: 2200 }, { label: '資格・免許', wait: 2400 }, { label: '現場配置', wait: 2200 }, { label: '育成分析', wait: 2000 }],
    industry: '設備・保守点検業', page: 'maintenance',
    label: '技能者・資格・現場配置の管理システム',
    caption: '技能者ごとの資格と免許の期限を管理し、現場への配置と育成状況まで追えるようにします。資格切れのまま現場へ出す事故を防ぎます。',
    alt: '技能者の育成・資格・配置管理システムのデモを操作している様子。技能者、資格と免許、現場配置、育成分析の各画面を順に表示し、技能者ごとの資格の期限と配置状況が確認できる'
  },
  {
    id: 'demo-haisha', url: 'https://trustep-demo-haisha.vercel.app', role: '運行管理者',
    steps: [{ label: '配送・配車', wait: 2400 }, { label: '車両', wait: 2000 }, { label: '点呼記録', wait: 2400 }, { label: '運行分析', wait: 2200 }],
    industry: '運送・物流業', page: 'logistics',
    label: '配車・運行管理システム',
    caption: '配送案件の配車から、乗務前後の点呼記録、車検と免許の期限管理までを一元化します。車検切れ・免許失効を事前に知らせます。',
    alt: '運送業向け配車・運行管理システムのデモを操作している様子。配送と配車、車両、点呼記録、運行分析の各画面を順に表示し、配送案件と乗務員の点呼状況が一覧で確認できる'
  },
  {
    id: 'demo-keihi', url: 'https://trustep-demo-keihi.vercel.app', role: '承認者',
    steps: [{ label: '経費申請', wait: 2400 }, { label: '承認', wait: 2200 }, { label: '経理処理', wait: 2200 }, { label: '経費分析', wait: 2000 }],
    industry: '士業・会計事務所', page: 'professional',
    label: '経費精算・稟議システム',
    caption: '経費の申請から承認、経理処理、分析までを一本の流れにします。紙の回覧と差し戻しのやり取りをなくします。',
    alt: '経費精算・稟議ワークフローシステムのデモを操作している様子。経費申請、承認、経理処理、経費分析の各画面を順に表示し、申請ごとの承認状況が一覧で確認できる'
  },
  {
    id: 'demo-kintai', url: 'https://trustep-demo-kintai.vercel.app', role: '拠点長',
    steps: [{ label: '従業員', wait: 2200 }, { label: '勤怠打刻', wait: 2400 }, { label: 'シフト', wait: 2200 }, { label: '労務分析', wait: 2200 }],
    industry: '人材・派遣・SES', page: 'staffing',
    label: '勤怠・シフト・給与管理システム',
    caption: '打刻からシフト作成、休暇申請、労務の分析までを一元化します。集計の手作業と、時間外労働の見落としを減らします。',
    alt: '勤怠・シフト・給与管理システムのデモを操作している様子。従業員、勤怠打刻、シフト、労務分析の各画面を順に表示し、従業員ごとの勤怠状況が一覧で確認できる'
  },
  {
    id: 'demo-tenpo', url: 'https://trustep-demo-tenpo.vercel.app', role: 'エリアマネージャー',
    steps: [{ label: '店舗', wait: 2200 }, { label: '日次売上', wait: 2400 }, { label: '売上分析', wait: 2400 }],
    industry: '小売・EC', page: 'retail',
    label: '多店舗の売上・分析システム',
    caption: '店舗ごとの日次売上を集め、横並びで比較できるようにします。各店からの報告を待たずに、その日の状況が分かります。',
    alt: '多店舗の売上管理・分析システムのデモを操作している様子。店舗、日次売上、売上分析の各画面を順に表示し、店舗ごとの売上が横並びで比較できる'
  },
  {
    id: 'demo-clinic', url: 'https://trustep-demo-clinic.vercel.app', role: '受付主任',
    steps: [{ label: '予約・受付', wait: 2400 }, { label: '患者', wait: 2200 }, { label: '来院分析', wait: 2200 }],
    industry: '医療・クリニック', page: 'medical',
    label: 'クリニックの予約・受付システム',
    caption: '予約の受付から当日の受付、患者情報の管理、来院状況の分析までをまとめます。電話対応と受付の待ち時間を減らします。',
    alt: 'クリニック向け予約・受付システムのデモを操作している様子。予約と受付、患者、来院分析の各画面を順に表示し、当日の予約状況と患者情報が一覧で確認できる'
  },
  {
    id: 'demo-zaiko', url: 'https://trustep-demo-zaiko.vercel.app', role: '代表取締役',
    steps: [{ label: '商品・在庫', wait: 2400 }, { label: '発注', wait: 2200 }, { label: '入出庫', wait: 2200 }, { label: '在庫分析', wait: 2200 }],
    industry: '製造・加工業', page: 'manufacturing',
    label: '在庫・発注管理システム',
    caption: '商品ごとの在庫数と発注点を管理し、入出庫の記録と在庫の分析までを一元化します。欠品と過剰在庫の両方を減らします。',
    alt: '在庫・発注管理システムのデモを操作している様子。商品・在庫、発注、入出庫、在庫分析の各画面を順に表示し、商品ごとの在庫数と発注状況が一覧で確認できる'
  },
  {
    id: 'demo-invoice',
    url: 'https://trustep-demo-invoice-auto.vercel.app',
    role: '経理担当',
    /* ★メニューの名前は、実際の画面のとおりに書くこと。
       「入金」「レポート」と書いたときは見つからず飛ばされた（実際の名前は
       「請求・入金分析」）。取引先マスタは列が多く、画面幅1280では
       文字が折り返して読みにくいため外している。 */
    steps: [
      { label: '請求書一覧', wait: 2400 },
      { label: '請求登録', wait: 2200 },
      { label: '請求・入金分析', wait: 2400 }
    ],
    industry: '全業種', page: null,
    label: '請求書の自動発行システム',
    caption:
      '案件の情報から請求書を自動で作成し、発行・入金の消込までをまとめて管理します。毎月の請求作業にかかる時間と、転記の間違いを減らします。',
    alt:
      '請求書自動発行システムのデモを操作している様子。ログインして請求書一覧・請求登録・請求と入金の分析の各画面を順に表示し、請求先ごとの請求状況と入金予定が一覧で確認できる'
  }

];

export const byId = (id) => targets.find((t) => t.id === id);
