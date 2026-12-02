import type { ReactNode } from 'react';

import { formatReleaseDate, releaseDateSortKey } from '@/domain/releaseDate';
import { type FragmentType, getFragmentData } from '@/gql';
import { fromGraphQLReleaseDate } from '@/lib/releaseDate';

import { SERIES_CARD_FRAGMENT } from './seriesCardFragment';

type SeriesCardProps = {
  series: FragmentType<typeof SERIES_CARD_FRAGMENT>;
  /** 今日（YYYY-MM-DD）。発売予定かどうかの判定に使う */
  today: string;
  /** カードの右側に置く操作（「本棚に追加」ボタンなど） */
  action?: ReactNode;
};

/** シリーズ1件のカード。タイトル、著者・出版社、最新巻とその発売日を出す */
export function SeriesCard({ series: seriesRef, today, action }: SeriesCardProps) {
  const series = getFragmentData(SERIES_CARD_FRAGMENT, seriesRef);
  // 巻は巻数の昇順で、同じ巻数なら通常版が先に並んでいる。最新巻は最後の巻数の最初の版
  const latestNumber = series.volumes.at(-1)?.number;
  const latest = series.volumes.find((v) => v.number === latestNumber);
  const latestDate = latest ? fromGraphQLReleaseDate(latest.releaseDate) : null;
  const latestKey = latestDate ? releaseDateSortKey(latestDate) : null;
  const isUpcoming = latestKey !== null && latestKey > today;

  return (
    <article className="flex items-start justify-between gap-4 rounded-lg border border-gray-200 bg-white p-4">
      <div className="min-w-0">
        <h3 className="text-base font-bold break-words text-gray-900">{series.title}</h3>
        <p className="mt-1 text-sm text-gray-600">{[series.author, series.publisher].filter(Boolean).join('・')}</p>
        {latest && latestDate && (
          <p className="mt-2 text-sm text-gray-800">
            最新 {latest.number}巻（{formatReleaseDate(latestDate)}）
            {isUpcoming && (
              <span className="ml-2 rounded-full bg-blue-100 px-2 py-0.5 text-xs font-semibold text-blue-800">
                発売予定
              </span>
            )}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </article>
  );
}
