import type { ReactNode } from 'react';

/** 各画面の本文の枠。幅と余白を全画面でそろえる */
export function PageMain({ children }: { children: ReactNode }) {
  return <main className="mx-auto w-full max-w-3xl px-4 py-10 sm:py-14">{children}</main>;
}
