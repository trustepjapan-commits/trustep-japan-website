# サーバーにだけ存在していたページ（2026-11-30 取り込み）

## なぜこのフォルダがあるか

本番のサーバーには置かれているのに、**作業フォルダには無い**ページが見つかりました。
このままだと次の3つが起きます。

1. 誰も中身を直せない（手元に無いので編集できない）
2. 点検の道具（tools/aio-audit.mjs など）が見ない（サイトマップにも載っていない）
3. 消してしまっても気づけない

失われないよう、本番から取り込んで置いています。**原本はいまも本番で動いています。**

## 何が入っているか

| ファイル | 本番での状況 |
|---|---|
| `reason-for-choosing.html` | 3か月で **276表示・2クリック・17.6位**。検索から人が来ている |
| `shindan_lp_.html` | 「90分 無料経営診断」のLP。574KB |

どちらも、サイト内のどのページからもリンクされておらず、sitemap.xml にも載っていません。
営業の場で直接URLをお伝えして使っている可能性があります。

## 扱いを決めるまで、やってはいけないこと

- **本番から消さないでください。** 特に `reason-for-choosing.html` は検索からの訪問があります。
- このフォルダのファイルを直しても、本番には反映されません（deploy.sh の送信対象外）。

## 決めること

1. 今後も使うなら … ルート直下へ移し、deploy.sh の送信一覧に加え、sitemap.xml に載せる
2. 使わないなら … 本番から消すか、中身の合う現行ページへ転送する

## 一緒に見つかった、消してよい残骸（本番にのみ存在）

本物が手元にある複製です。

- `advisory-and-outside-director-consulting~.html`（正規URLは本物を指している）
- `ai-talent-development-consulting~.html`（同）
- `top-seller-advance-lp~.html`（同）
- `corporate-custom-ai-training~.html`
- `trustforge-lp .html` … **ファイル名に空白**。3か月で23表示・24.4位。本物は `trust-forge-lp.html`
- `readme.html` … WordPress の ReadMe。**入っていたことと版が外から読めるため、消したほうがよい**

---

## 2026-11-30：残骸6件を本番から削除しました

控えは `deleted-20261130/` に取ってあります（削除前に本番と大きさが一致することを確認済み）。
**消しただけでは404になり、検索での評価が捨てられる**ため、本物への転送を先に入れてから削除しました。

| 消したファイル | いまの挙動 |
|---|---|
| `advisory-and-outside-director-consulting~.html` | 301 → `/advisory-and-outside-director-consulting.html` |
| `ai-talent-development-consulting~.html` | 301 → `/ai-talent-development-consulting.html` |
| `corporate-custom-ai-training~.html` | 301 → `/corporate-custom-ai-training.html` |
| `top-seller-advance-lp~.html` | 301 → `/top-seller-advance-lp.html` |
| `trustforge-lp .html`（23表示あり） | 301 → `/trust-forge-lp.html` |
| `readme.html`（WordPressのReadMe） | 410（恒久削除） |

転送の指定は `.htaccess` にあります。**ファイルを消しただけでは効かないので、この指定を消さないでください。**

`reason-for-choosing.html` と `shindan_lp_.html` は**消していません**。本番で200のまま動いています。
