'use client';

import './globals.css';

/**
 * 全画面共通の枠（ヘッダーなど）でエラーが起きたときの画面。
 * 共通の枠ごと置き換わるので、<html> と <body> をここで用意する。
 */
export default function GlobalError({ retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return (
    <html lang="ja">
      <body className="bg-white font-sans text-gray-900">
        <title>表示できませんでした | 続刊トラッカー</title>
        <main className="mx-auto w-full max-w-3xl px-4 py-10 text-center sm:py-14">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">表示できませんでした</h1>
          <p className="mt-3 leading-relaxed text-gray-600 sm:text-lg">
            想定外のエラーが起きました。もう一度表示するか、時間をおいてからお試しください。
          </p>
          <button
            type="button"
            onClick={() => retry()}
            className="mt-6 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
          >
            もう一度表示する
          </button>
        </main>
      </body>
    </html>
  );
}
