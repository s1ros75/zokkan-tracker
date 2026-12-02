import Link from 'next/link';
import { Suspense } from 'react';

import { CurrentNavList } from './CurrentNavList';
import { NavList } from './NavList';

/**
 * 全画面共通のヘッダー。
 * 今いる画面の印には URL が要るが、URL が前もって分からない画面（/series/[id]）では
 * URL を読む部分を Suspense の中に置く必要がある（Next.js 16 の Cache Components の決まり）。
 * 読むまでは印のない同じ項目を出すので、表示はちらつかない。
 */
export function SiteHeader() {
  return (
    <header className="border-b border-gray-200 bg-white">
      <div className="mx-auto flex w-full max-w-3xl items-center justify-between px-4 py-3">
        <Link href="/" className="font-bold text-gray-900">
          続刊トラッカー
        </Link>
        <nav aria-label="メイン">
          <Suspense fallback={<NavList pathname={null} />}>
            <CurrentNavList />
          </Suspense>
        </nav>
      </div>
    </header>
  );
}
