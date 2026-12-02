'use client';

import { useQuery } from '@apollo/client/react';
import { useLiveQuery } from 'dexie-react-hooks';
import Link from 'next/link';

import { Button } from '@/components/ui/Button';
import { AddToShelfButton } from '@/features/shelf/AddToShelfButton';
import { summarizeShelfItem } from '@/features/shelf/summarizeShelfItem';
import { fromGraphQLReleaseDate, todayInJapan } from '@/lib/releaseDate';
import { useDatabase } from '@/storage/DatabaseProvider';
import { removeFromShelf, setVolumeOwned } from '@/storage/shelf';

import { buildVolumeRows } from './buildVolumeRows';
import { SERIES_DETAIL } from './seriesDetailQuery';
import { VolumeList } from './VolumeList';

const BADGE_CLASSES = {
  warning: 'bg-amber-100 text-amber-900',
  info: 'bg-blue-100 text-blue-800',
  neutral: 'bg-gray-100 text-gray-800',
  success: 'bg-green-100 text-green-800',
} as const;

/** S04 シリーズ詳細。巻の一覧と、持っている巻の付け外し */
export function SeriesDetail({ id, today: todayProp }: { id: string; today?: string }) {
  const db = useDatabase();
  const { data, loading, error, refetch } = useQuery(SERIES_DETAIL, { variables: { id } });
  // undefined: 読み込み中、null: 本棚にない
  const shelf = useLiveQuery(async () => {
    const entry = await db.shelf.get(id);
    if (!entry) return null;
    return { entry, ownedNumbers: (await db.ownership.get(id))?.ownedNumbers ?? [] };
  }, [db, id]);

  if (loading || shelf === undefined) {
    return (
      <p role="status" className="text-gray-700">
        シリーズの情報を読み込んでいます…
      </p>
    );
  }

  if (error) {
    return (
      <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4">
        <p className="text-red-900">シリーズの情報を取得できませんでした。時間をおいてもう一度お試しください。</p>
        <Button variant="secondary" className="mt-3" onClick={() => refetch()}>
          もう一度読み込む
        </Button>
      </div>
    );
  }

  const series = data?.series;
  if (!series) {
    return (
      <div>
        <h1 className="text-2xl font-bold">シリーズが見つかりませんでした</h1>
        <p className="mt-4">
          <Link href="/search" className="font-semibold text-blue-800 underline underline-offset-2">
            検索画面へ
          </Link>
        </p>
      </div>
    );
  }

  // 今日の日付は、データを読み込んだあと（ブラウザの中）でだけ求める（画面を前もって生成するときに new Date() は使えないため）
  const today = todayProp ?? todayInJapan();
  const volumes = series.volumes.map((v) => ({ ...v, releaseDate: fromGraphQLReleaseDate(v.releaseDate) }));
  const ownedNumbers = shelf?.ownedNumbers ?? [];
  const rows = buildVolumeRows(volumes, ownedNumbers, today);
  const summary = shelf ? summarizeShelfItem(ownedNumbers, volumes, today) : null;

  const handleRemove = async () => {
    if (!window.confirm(`「${series.title}」を本棚から外しますか？\n持っている巻の記録も消えます。`)) return;
    await removeFromShelf(db, series.id);
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold break-words">{series.title}</h1>
          <p className="mt-1 text-gray-600">{[series.author, series.publisher].filter(Boolean).join('・')}</p>
        </div>
        {!shelf && (
          <div className="shrink-0">
            <AddToShelfButton series={series} />
          </div>
        )}
      </div>

      {summary && (
        <section aria-labelledby="summary-heading" className="rounded-lg border border-gray-200 bg-white p-4">
          <h2 id="summary-heading" className="sr-only">
            持っている巻と次の巻
          </h2>
          <p className="text-gray-800">{summary.owned}</p>
          {summary.next && (
            <p className="mt-1 text-gray-800">
              {summary.next.text}
              {summary.next.badge && (
                <span
                  className={`ml-2 rounded-full px-2 py-0.5 text-xs font-semibold ${BADGE_CLASSES[summary.next.badge.tone]}`}
                >
                  {summary.next.badge.label}
                </span>
              )}
            </p>
          )}
        </section>
      )}

      <section aria-labelledby="volumes-heading">
        <h2 id="volumes-heading" className="mb-2 text-lg font-bold text-gray-900">
          巻の一覧
        </h2>
        <VolumeList
          rows={rows}
          editable={shelf !== null}
          onToggle={(volumeNumber, owned) => void setVolumeOwned(db, series.id, volumeNumber, owned)}
        />
      </section>

      {shelf && (
        <div>
          <Button variant="secondary" onClick={handleRemove}>
            本棚から外す
          </Button>
        </div>
      )}
    </div>
  );
}
