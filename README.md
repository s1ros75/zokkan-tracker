# 続刊トラッカー（仮）

集めている漫画の次の巻の発売日を追いかけて、買い忘れと二重買いを防ぐ Web アプリです。

> 開発中です。2027年2月末に MVP を公開する予定です。

## 技術スタック

| 分類 | 採用しているもの |
| --- | --- |
| フレームワーク | Next.js（App Router）、React、TypeScript |
| スタイリング | Tailwind CSS |
| コンポーネント開発 | Storybook（Vite ベース）+ MSW |
| 単体テスト | Jest + Testing Library |
| ストーリーのテスト | Vitest（Storybook のテスト機能。アクセシビリティ違反をエラーにする） |
| E2E テスト | Playwright + axe |
| CI | GitHub Actions |

## 開発

Node.js 22 を使います。

```sh
npm install
npm run dev            # 開発サーバー
npm run storybook      # Storybook（http://localhost:6006）
npm test               # 単体テスト（Jest）
npm run test:stories   # ストーリーのテスト（Vitest + Playwright）
npm run test:e2e       # E2E テスト（本番ビルドに対して実行）
```

## ディレクトリ構成

```
src/
  app/            # ルーティング（画面は薄く、features を呼ぶだけ）
  components/ui/  # 共通コンポーネント
  domain/         # UI に依存しないルール（巻数の取り出し、次の巻など）
mocks/            # MSW のハンドラー（Storybook・Jest・Playwright で共用）
e2e/              # Playwright
```

## データについて

書誌データは[国立国会図書館サーチ](https://ndlsearch.ndl.go.jp/)の API を利用する予定です。
