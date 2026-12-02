import type { Metadata } from 'next';
import { Suspense } from 'react';

import { SearchPageContent } from '@/features/search/SearchPageContent';

export const metadata: Metadata = { title: '検索 | 続刊トラッカー' };

// S02 検索
export default function SearchPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-8">
      <h1 className="text-2xl font-bold">検索</h1>
      <div className="mt-4">
        {/* URL の検索語はリクエストのときにしか分からないので、Suspense の中で読む */}
        <Suspense fallback={<p className="text-gray-700">読み込んでいます…</p>}>
          <SearchPageContent />
        </Suspense>
      </div>
    </main>
  );
}
