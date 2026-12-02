export const NAV_ITEMS = [
  { href: '/', label: 'ホーム' },
  { href: '/shelf', label: '本棚' },
  { href: '/search', label: '検索' },
] as const;

/** その項目の画面を開いているか。ホームは完全一致、ほかは配下の URL も含める */
export function isCurrentNav(href: string, pathname: string): boolean {
  return href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`);
}
