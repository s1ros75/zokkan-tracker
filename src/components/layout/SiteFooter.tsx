import Link from 'next/link';

/**
 * 全画面共通のフッター。
 * 国立国会図書館サーチの利用条件で「NDLサーチの API を用いていることの明記」が求められているので、どの画面にも出す。
 */
export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-gray-200 bg-white">
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-2 px-4 py-6 text-sm text-gray-700">
        <p>
          書誌データは
          <a
            href="https://ndlsearch.ndl.go.jp/"
            className="mx-1 text-blue-800 underline underline-offset-2"
            rel="noopener noreferrer"
            target="_blank"
          >
            国立国会図書館サーチ
          </a>
          の API から取得しています。
        </p>
        <p>
          <Link href="/about" className="text-blue-800 underline underline-offset-2">
            このアプリについて（データの出どころ・保存の仕方）
          </Link>
        </p>
      </div>
    </footer>
  );
}
