'use client';

import { useSearchParams } from 'next/navigation';

import { SearchForm } from './SearchForm';
import { SearchResults } from './SearchResults';

/** S02 検索画面の中身。検索語は URL（?q=）から読む */
export function SearchPageContent() {
  const query = useSearchParams().get('q')?.trim() ?? '';

  return (
    <>
      {/* 検索語が変わったらフォームを作り直して、入力欄を URL の検索語にそろえる */}
      <SearchForm key={query} initialQuery={query} />
      <div className="mt-10">
        <SearchResults query={query} />
      </div>
    </>
  );
}
