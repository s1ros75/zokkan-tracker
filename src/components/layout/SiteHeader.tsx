import Link from 'next/link';

const NAV_ITEMS = [
  { href: '/', label: 'ホーム' },
  { href: '/shelf', label: '本棚' },
  { href: '/search', label: '検索' },
] as const;

/** 全画面共通のヘッダー */
export function SiteHeader() {
  return (
    <header className="border-b border-gray-200 bg-white">
      <div className="mx-auto flex w-full max-w-3xl items-center justify-between px-4 py-3">
        <Link href="/" className="font-bold text-gray-900">
          続刊トラッカー
        </Link>
        <nav aria-label="メイン">
          <ul className="flex gap-4 text-sm">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="text-gray-700 hover:text-gray-900 hover:underline">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
