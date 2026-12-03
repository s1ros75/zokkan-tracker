import type { ReactNode } from 'react';

/** 各画面の最上部。中央寄せの大きな見出しと、その下の説明 */
export function PageHero({ title, children }: { title: ReactNode; children?: ReactNode }) {
  return (
    <div className="text-center">
      <h1 className="text-3xl font-bold tracking-tight break-words text-gray-900 sm:text-4xl">{title}</h1>
      {children && <div className="mt-3 text-base leading-relaxed text-gray-600 sm:text-lg">{children}</div>}
    </div>
  );
}
