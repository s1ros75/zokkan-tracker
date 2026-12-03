import Link from 'next/link';

import { NAV_ITEMS, isCurrentNav } from './navItems';

/**
 * ヘッダーの項目の一覧。今いる画面の項目には aria-current を付け、太字と下線で示す。
 * pathname が null（まだ URL を読んでいない）のときは、どの項目にも印を付けない。
 */
export function NavList({ pathname }: { pathname: string | null }) {
  return (
    <ul className="flex gap-1 text-sm">
      {NAV_ITEMS.map((item) => {
        const current = pathname !== null && isCurrentNav(item.href, pathname);
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={current ? 'page' : undefined}
              className={
                current
                  ? 'block rounded-full bg-gray-100 px-3 py-1.5 font-bold text-gray-900'
                  : 'block rounded-full px-3 py-1.5 text-gray-700 hover:bg-gray-50 hover:text-gray-900'
              }
            >
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
