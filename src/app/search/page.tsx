import type { Metadata } from 'next';
import { Suspense } from 'react';

import { PageHero } from '@/components/layout/PageHero';
import { PageMain } from '@/components/layout/PageMain';
import { SearchPageContent } from '@/features/search/SearchPageContent';

export const metadata: Metadata = { title: '検索 | 続刊トラッカー' };

// S02 検索
export default function SearchPage() {
  return (
    <PageMain>
      <PageHero title="検索">
        <p>集めている漫画をタイトルで探して、本棚に追加します。</p>
      </PageHero>
      <div className="mt-8">
        {/* URL の検索語はリクエストのときにしか分からないので、Suspense の中で読む */}
        <Suspense fallback={<p className="text-center text-gray-700">読み込んでいます…</p>}>
          <SearchPageContent />
        </Suspense>
      </div>
    </PageMain>
  );
}
