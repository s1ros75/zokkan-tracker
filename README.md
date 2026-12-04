# 続刊トラッカー

集めている漫画の「次の巻」の発売日を追いかけて、**買い忘れと二重買いを防ぐ** Web アプリです。

[![CI](https://github.com/s1ros75/zokkan-tracker/actions/workflows/ci.yml/badge.svg)](https://github.com/s1ros75/zokkan-tracker/actions/workflows/ci.yml)

**https://zokkan-tracker.vercel.app**（アカウント登録なしで、すぐ使えます）

![ホーム画面：次の巻を「発売済み・未購入」「30日以内に発売」に分けて並べる](docs/images/home.png)

## 何ができるか

1. **検索**：漫画のタイトルで検索すると、国立国会図書館サーチの書誌データを「シリーズ単位」にまとめて表示します。
2. **本棚に追加**：「何巻まで持っているか」を入れて本棚に登録します。
3. **ホーム**：本棚のシリーズごとに次の巻を調べ、「発売済み・未購入」「30日以内に発売」「それ以降」「発売日未定」に分けて並べます。
4. **シリーズ詳細**：巻ごとに「持っている」を付け外しできます。抜けている巻もここで分かります。
5. **バックアップ**：本棚をファイルに書き出し、別の端末やブラウザで読み込んで戻せます。
6. **ホーム画面に追加（PWA）**：スマートフォンのホーム画面に追加して、アプリのように開けます。

| 検索 | 本棚 | シリーズ詳細 |
| --- | --- | --- |
| ![検索結果](docs/images/search.png) | ![本棚](docs/images/shelf.png) | ![シリーズ詳細](docs/images/series.png) |

アカウント登録は不要です。本棚はブラウザ（IndexedDB）の中だけに保存し、サーバーには持っている巻の記録を送りません。

## 構成

```mermaid
flowchart LR
  subgraph Browser["ブラウザ"]
    UI["Next.js（App Router）<br/>React / Tailwind CSS"]
    Apollo["Apollo Client"]
    Dexie[("IndexedDB<br/>（Dexie）<br/>本棚・持っている巻")]
    UI --> Apollo
    UI <--> Dexie
  end
  subgraph Server["Next.js サーバー（BFF）"]
    Yoga["/api/graphql<br/>GraphQL Yoga"]
    Domain["domain/<br/>巻数の読み取り・シリーズへのまとめ"]
    Cache["CachedCatalog<br/>6時間キャッシュ・同時リクエストの集約"]
    Ndl["NdlCatalog<br/>間隔調整・429 の再試行"]
    Yoga --> Cache --> Ndl
    Ndl --> Domain
  end
  NDL[("国立国会図書館サーチ<br/>OpenSearch API（XML）")]
  Apollo -- "GraphQL<br/>（検索語・シリーズ ID だけ）" --> Yoga
  Ndl -- HTTP --> NDL
```

- **BFF（GraphQL）**：NDL の API は XML で、1冊ごとのばらばらなデータを返します。BFF で「シリーズ → 巻」の形に整え、画面に必要な項目だけを GraphQL で渡します。
- **型は GraphQL のスキーマから生成**：サーバーのリゾルバーの型と、画面のクエリの型を GraphQL Code Generator で生成しています。画面側は fragment masking を使い、コンポーネントが自分で宣言した項目しか読めないようにしています。
- **個人のデータはブラウザだけに置く**：本棚はブラウザの IndexedDB に保存します。サーバーに送るのは、検索語と、最新巻を調べるためのシリーズ ID だけです。

## 設計で判断したこと

### 1. 個人情報を持たない
アカウントを作らず、本棚はブラウザの中だけに保存しました。個人情報を預からないので、漏えいのリスクと運用の負担がなくなります。代わりに、データを失ったときの手当てを2つ入れました。

- 本棚に追加したときに `navigator.storage.persist()` で、データを消さないようブラウザに頼む
- iPhone の Safari で開いている人に、ホーム画面への追加を案内する。Safari はしばらく開かないサイトのデータを消すことがありますが、ホーム画面に追加した Web アプリは対象外です
- 本棚を JSON ファイルに書き出し・読み込みできるようにする。読み込むファイルは Zod で検証し、形式に版番号を持たせて将来の変更に備えています。読み込みは、ファイルにあるシリーズだけを上書きし、他の端末で追加したシリーズは消しません

### 2. 書誌データを「シリーズ」にまとめるロジックを UI から切り離す
NDL のデータは1冊ずつ登録されていて、表記の揺れもあります。そこで、シリーズにまとめる処理を `src/domain/` の純粋な関数に分け、単体テストで固めました。

| 問題 | 対応 |
| --- | --- |
| 巻数がタイトルや巻次欄にばらばらに入っている（「VOL.10」「巻114」「（2）」など） | `parseVolume` で巻数と特装版かどうかを読み取る |
| 全角・半角、読み仮名のかっこ書き、サブタイトルの記号の違いで、同じシリーズが分かれる | 正規化したキー（`seriesKey`）でまとめる |
| 小説・画集や、レーベル名だけ漫画のものが混ざる | 分類（NDLC Y84 / NDC 726.1）を優先し、分類がない近刊だけレーベル名で判断する |
| 翻訳版が先に並ぶ | 出版国（`dcndl:publicationPlace`）で日本以外を除く |
| 同じ本が複数の提供元から重複する | ISBN でまとめ、発売日の精度が高い方を使う |

### 3. 外部 API に負荷をかけない・遅さを隠す
- **検索結果は最大 500 件**：「ONE PIECE」は関連本が2,600件以上あり、本編の最新巻が500件に入りません。そのため、件数が多いときだけ近刊（JPRO）に絞った2回目の問い合わせをしています。
- **資料種別を「図書」に絞る**：ある作品の検索が 42 秒から 3.3 秒になりました。
- **サーバー側のキャッシュ**：結果を6時間キャッシュし、同じ検索が同時に来たときは NDL への問い合わせを1回にまとめます。
- **NDL への配慮**：問い合わせの間隔を空け、429 のときは `Retry-After` に従って再試行します。BFF 側も IP ごとに回数を制限しています。
- **待ち時間の見せ方**：検索中は経過秒数を出し、10秒を超えたら時間がかかる理由を添えます。

### 4. Next.js 16 の Cache Components に合わせる
画面を前もって生成するときは `new Date()` が使えません。そのため「今日」の日付は、データを読み込んだ後（ブラウザの中）で求めています。動的なルートの `params` や `usePathname` は Suspense の中で読むようにしています。

## テスト

| 種類 | ツール | 件数 | 対象 |
| --- | --- | --- | --- |
| 単体テスト | Jest + Testing Library | 236 | domain の純粋関数、BFF（GraphQL のリゾルバー・キャッシュ・再試行・回数制限）、IndexedDB の操作 |
| ストーリーのテスト | Storybook 11 + Vitest（ブラウザ） | 57 | 各コンポーネントの状態（読み込み中・エラー・0件など）と操作。アクセシビリティ違反はエラーにする |
| E2E テスト | Playwright + axe | 42 | 本番ビルドに対して、検索 → 本棚に追加 → ホーム → 詳細の流れと、各画面のアクセシビリティ |

- **MSW のモックを3か所で共用**：Storybook・Jest・Playwright で同じハンドラーを使います。E2E では Next.js の `instrumentation.ts` からサーバー側で MSW を起動し、NDL への通信を保存済みの XML（`mocks/fixtures/`）に置き換えます。外部 API の状態に左右されずに本番ビルドを試せます。
- **見た目の確認は Storybook で行う**：デザインツールでモックを作らず、Storybook の各状態を画面の仕様として扱っています。
- **CI**（GitHub Actions）：生成した GraphQL の型がスキーマと一致しているかの確認、lint、型チェック、3種類のテスト、Storybook のビルドを、push のたびに実行します。

## 技術スタック

| 分類 | 採用しているもの |
| --- | --- |
| フレームワーク | Next.js 16（App Router・Cache Components）、React 19、TypeScript |
| スタイリング | Tailwind CSS 4、lucide-react（アイコン） |
| API | GraphQL Yoga 6（BFF）、Apollo Client 4、GraphQL Code Generator |
| データ保存 | Dexie 4（IndexedDB） |
| フォーム | React Hook Form、Zod 4 |
| テスト | Jest 30、Vitest 5、Storybook 11、Playwright、axe-core、MSW 3 |
| CI | GitHub Actions |

## ディレクトリ構成

```
src/
  app/          ルーティング。画面のファイルは薄く、features を呼ぶだけ
  features/     画面ごとの部品とロジック（home / search / shelf / series）
  components/   画面をまたいで使う部品（layout / ui / series）
  domain/       UI に依存しないルール（巻数の読み取り、シリーズへのまとめ、次の巻の判定）
  server/       BFF（GraphQL のスキーマ・リゾルバー、NDL への問い合わせ、キャッシュ、回数制限）
  storage/      IndexedDB（本棚・持っている巻）
  gql/          GraphQL Code Generator が生成する画面側の型
mocks/          MSW のハンドラーと NDL の応答の保存データ（Storybook・Jest・Playwright で共用）
e2e/            Playwright
```

## 開発

Node.js 22 を使います（`.nvmrc`）。

```sh
npm install
npm run dev            # 開発サーバー（http://localhost:3000）
npm run storybook      # Storybook（http://localhost:6006）
npm test               # 単体テスト（Jest）
npm run test:stories   # ストーリーのテスト（Vitest + Playwright）
npm run test:e2e       # E2E テスト（本番ビルドに対して実行。NDL への通信はモック）
npm run codegen        # GraphQL の型を生成し直す
```

開発サーバーは実際の国立国会図書館サーチに問い合わせます。`MOCK_NDL=1 npm run dev` で起動すると、保存済みのデータで動きます。

## データの出典

書誌データは[国立国会図書館サーチ](https://ndlsearch.ndl.go.jp/)の API から取得しています。

- 国立国会図書館が作成した書誌データ：[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.ja)
- 発売前の本（近刊）の情報：出版情報登録センター（JPRO）
- 一部の書誌データ：国立情報学研究所 CiNii Research

このアプリは取得したデータを加工して表示しています。加工の内容は、アプリ内の「このアプリについて」（`/about`）に載せています。このアプリは国立国会図書館などの公式のサービスではありません。表紙の画像は表示していません。
