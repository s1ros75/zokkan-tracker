'use client';

import { usePathname } from 'next/navigation';

import { NavList } from './NavList';

/** 今の URL を読んで、ヘッダーの項目に今いる画面の印を付ける */
export function CurrentNavList() {
  return <NavList pathname={usePathname()} />;
}
