'use client';

import { useQuery } from '@apollo/client/react';
import { BookCopy, Lightbulb, SearchX, Type, X } from 'lucide-react';

import { FeatureStrip, type Feature } from '@/components/layout/FeatureStrip';
import { SectionHeading } from '@/components/layout/SectionHeading';
import { SeriesCard } from '@/components/series/SeriesCard';
import { Button } from '@/components/ui/Button';
import { Notice } from '@/components/ui/Notice';
import { AddToShelfButton } from '@/features/shelf/AddToShelfButton';
import { todayInJapan } from '@/lib/releaseDate';

import { SearchLoading } from './SearchLoading';
import { SEARCH_SERIES } from './searchSeries';

const TIPS: Feature[] = [
  {
    Icon: Type,
    tone: 'text-blue-600',
    title: 'タイトルの一部でも',
    text: '「フリーレン」のように一部だけでも探せます。',
  },
  {
    Icon: X,
    tone: 'text-amber-600',
    title: '巻数は入れない',
    text: '「15巻」などを付けずに、シリーズ名で探します。',
  },
  {
    Icon: BookCopy,
    tone: 'text-emerald-600',
    title: '日本の漫画だけ',
    text: '小説や翻訳版は結果に出しません。',
  },
];

/** 検索結果。読み込み中・エラー・0件・結果ありの4つの状態を出し分ける */
export function SearchResults({ query, today: todayProp }: { query: string; today?: string }) {
  const { data, loading, error, refetch } = useQuery(SEARCH_SERIES, {
    variables: { query },
    skip: query === '',
  });

  if (query === '') {
    return (
      <div className="flex flex-col gap-4">
        <p className="text-center text-gray-700">タイトルを入力して検索してください。</p>
        <FeatureStrip features={TIPS} />
      </div>
    );
  }

  if (loading) {
    return <SearchLoading query={query} />;
  }

  if (error) {
    return (
      <Notice tone="error" role="alert">
        <p>検索できませんでした。時間をおいてもう一度お試しください。</p>
        <Button variant="secondary" className="mt-3" onClick={() => refetch()}>
          もう一度検索する
        </Button>
      </Notice>
    );
  }

  const results = data?.searchSeries ?? [];
  if (results.length === 0) {
    return (
      <Notice tone="info" Icon={SearchX}>
        <p className="font-semibold text-gray-900">「{query}」に一致する漫画が見つかりませんでした。</p>
        <p className="mt-1 flex items-start gap-1 text-sm text-gray-700">
          <Lightbulb aria-hidden className="mt-0.5 size-4 shrink-0 text-amber-600" />
          タイトルを短くするか、巻数や記号を除いてもう一度お試しください。
        </p>
      </Notice>
    );
  }

  // 今日の日付は、結果が出たあと（ブラウザの中）でだけ求める（画面を前もって生成するときに new Date() は使えないため）
  const today = todayProp ?? todayInJapan();

  return (
    <section aria-labelledby="search-results-heading">
      <SectionHeading
        id="search-results-heading"
        title={`検索結果（${results.length}件）`}
        Icon={BookCopy}
        tone="blue"
        description="追加すると、次の巻の発売日をホームで確認できます。"
      />
      <ul className="mt-4 flex flex-col gap-3">
        {results.map((series) => (
          <li key={series.id}>
            <SeriesCard series={series} today={today} action={<AddToShelfButton series={series} />} />
          </li>
        ))}
      </ul>
    </section>
  );
}
