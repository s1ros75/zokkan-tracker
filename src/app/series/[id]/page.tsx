import type { Metadata } from 'next';
import { Suspense } from 'react';

import { SeriesDetail } from '@/features/series/SeriesDetail';

export const metadata: Metadata = { title: 'シリーズ詳細 | 続刊トラッカー' };

// S04 シリーズ詳細。シリーズの ID は前もって分からないので、Suspense の中で受け取る（Next.js 16 の Cache Components の決まり）
export default function SeriesPage({ params }: PageProps<'/series/[id]'>) {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-8">
      <Suspense fallback={<p className="text-gray-700">読み込んでいます…</p>}>
        {params.then(({ id }) => (
          <SeriesDetail id={id} />
        ))}
      </Suspense>
    </main>
  );
}
