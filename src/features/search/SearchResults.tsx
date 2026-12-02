'use client';

import { useQuery } from '@apollo/client/react';

import { SeriesCard } from '@/components/series/SeriesCard';
import { Button } from '@/components/ui/Button';
import { AddToShelfButton } from '@/features/shelf/AddToShelfButton';
import { todayInJapan } from '@/lib/releaseDate';

import { SEARCH_SERIES } from './searchSeries';

/** 検索結果。読み込み中・エラー・0件・結果ありの4つの状態を出し分ける */
export function SearchResults({ query, today: todayProp }: { query: string; today?: string }) {
  const { data, loading, error, refetch } = useQuery(SEARCH_SERIES, {
    variables: { query },
    skip: query === '',
  });

  if (query === '') {
    return <p className="text-gray-700">タイトルを入力して検索してください。</p>;
  }

  if (loading) {
    return (
      <div role="status" className="text-gray-700">
        <p>「{query}」を検索しています…</p>
        <p className="mt-1 text-sm text-gray-600">巻数の多い作品は、初回の検索に時間がかかることがあります。</p>
      </div>
    );
  }

  if (error) {
    return (
      <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4">
        <p className="text-red-900">検索できませんでした。時間をおいてもう一度お試しください。</p>
        <Button variant="secondary" className="mt-3" onClick={() => refetch()}>
          もう一度検索する
        </Button>
      </div>
    );
  }

  const results = data?.searchSeries ?? [];
  if (results.length === 0) {
    return <p className="text-gray-700">「{query}」に一致する漫画が見つかりませんでした。</p>;
  }

  // 今日の日付は、結果が出たあと（ブラウザの中）でだけ求める（画面を前もって生成するときに new Date() は使えないため）
  const today = todayProp ?? todayInJapan();

  return (
    <section aria-labelledby="search-results-heading">
      <h2 id="search-results-heading" className="text-lg font-bold text-gray-900">
        検索結果（{results.length}件）
      </h2>
      <ul className="mt-3 flex flex-col gap-3">
        {results.map((series) => (
          <li key={series.id}>
            <SeriesCard series={series} today={today} action={<AddToShelfButton series={series} />} />
          </li>
        ))}
      </ul>
    </section>
  );
}
