'use client';

import { useQuery } from '@apollo/client/react';
import { useLiveQuery } from 'dexie-react-hooks';
import { BookMarked, CalendarClock, ListChecks, SearchX, Trash2 } from 'lucide-react';
import Link from 'next/link';

import { PageHero } from '@/components/layout/PageHero';
import { SectionHeading } from '@/components/layout/SectionHeading';
import { Button, buttonClasses } from '@/components/ui/Button';
import { IconBadge } from '@/components/ui/IconBadge';
import { Notice } from '@/components/ui/Notice';
import { Pill } from '@/components/ui/Pill';
import { AddToShelfButton } from '@/features/shelf/AddToShelfButton';
import { summarizeShelfItem } from '@/features/shelf/summarizeShelfItem';
import { fromGraphQLReleaseDate, todayInJapan } from '@/lib/releaseDate';
import { useDatabase } from '@/storage/DatabaseProvider';
import { removeFromShelf, setVolumeOwned } from '@/storage/shelf';

import { buildVolumeRows } from './buildVolumeRows';
import { SERIES_DETAIL } from './seriesDetailQuery';
import { VolumeList } from './VolumeList';

/** S04 シリーズ詳細。巻の一覧と、持っている巻の付け外し */
export function SeriesDetail({ id, today: todayProp }: { id: string; today?: string }) {
  const db = useDatabase();
  const { data, loading, error, refetch } = useQuery(SERIES_DETAIL, {
    variables: { id },
  });
  // undefined: 読み込み中、null: 本棚にない
  const shelf = useLiveQuery(async () => {
    const entry = await db.shelf.get(id);
    if (!entry) return null;
    return {
      entry,
      ownedNumbers: (await db.ownership.get(id))?.ownedNumbers ?? [],
    };
  }, [db, id]);

  if (loading || shelf === undefined) {
    return (
      <p role="status" className="text-center text-gray-700">
        シリーズの情報を読み込んでいます…
      </p>
    );
  }

  if (error) {
    return (
      <Notice tone="error" role="alert">
        <p>シリーズの情報を取得できませんでした。時間をおいてもう一度お試しください。</p>
        <Button variant="secondary" className="mt-3" onClick={() => refetch()}>
          もう一度読み込む
        </Button>
      </Notice>
    );
  }

  const series = data?.series;
  if (!series) {
    return (
      <div className="flex flex-col items-center gap-6">
        <IconBadge Icon={SearchX} tone="gray" size="lg" />
        <PageHero title="シリーズが見つかりませんでした">
          <p>書誌データが更新されて、シリーズのまとまりが変わった可能性があります。</p>
        </PageHero>
        <Link href="/search" className={buttonClasses('primary')}>
          検索画面へ
        </Link>
      </div>
    );
  }

  // 今日の日付は、データを読み込んだあと（ブラウザの中）でだけ求める（画面を前もって生成するときに new Date() は使えないため）
  const today = todayProp ?? todayInJapan();
  const volumes = series.volumes.map((v) => ({
    ...v,
    releaseDate: fromGraphQLReleaseDate(v.releaseDate),
  }));
  const ownedNumbers = shelf?.ownedNumbers ?? [];
  const rows = buildVolumeRows(volumes, ownedNumbers, today);
  const summary = shelf ? summarizeShelfItem(ownedNumbers, volumes, today) : null;

  const handleRemove = async () => {
    if (!window.confirm(`「${series.title}」を本棚から外しますか？\n持っている巻の記録も消えます。`)) return;
    await removeFromShelf(db, series.id);
  };

  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-col items-center gap-5">
        <PageHero title={series.title}>
          <p>{[series.author, series.publisher].filter(Boolean).join('・')}</p>
        </PageHero>
        {!shelf && <AddToShelfButton series={series} />}
      </div>

      {summary && (
        <section aria-labelledby="summary-heading">
          <h2 id="summary-heading" className="sr-only">
            持っている巻と次の巻
          </h2>
          <ul className="grid gap-4 rounded-2xl bg-gray-100 p-5 sm:grid-cols-2 sm:p-6">
            <li className="flex items-start gap-3">
              <BookMarked aria-hidden className="mt-0.5 size-5 shrink-0 text-violet-600" />
              <div>
                <p className="text-sm font-bold text-gray-900">持っている巻</p>
                <p className="mt-0.5 text-gray-800">{summary.owned}</p>
              </div>
            </li>
            {summary.next && (
              <li className="flex items-start gap-3">
                <CalendarClock aria-hidden className="mt-0.5 size-5 shrink-0 text-blue-600" />
                <div>
                  <p className="text-sm font-bold text-gray-900">次の巻</p>
                  <p className="mt-0.5 text-gray-800">
                    {summary.next.text}
                    {summary.next.badge && (
                      <Pill tone={summary.next.badge.tone} className="ml-2">
                        {summary.next.badge.label}
                      </Pill>
                    )}
                  </p>
                </div>
              </li>
            )}
          </ul>
        </section>
      )}

      <section aria-labelledby="volumes-heading">
        <SectionHeading
          id="volumes-heading"
          title="巻の一覧"
          Icon={ListChecks}
          tone="blue"
          description="新しい巻から順に並べています。"
        />
        <div className="mt-4">
          <VolumeList
            rows={rows}
            editable={shelf !== null}
            onToggle={(volumeNumber, owned) => void setVolumeOwned(db, series.id, volumeNumber, owned)}
          />
        </div>
      </section>

      {shelf && (
        <div className="flex justify-center border-t border-gray-200 pt-8">
          <Button variant="secondary" onClick={handleRemove}>
            <Trash2 aria-hidden className="size-4" />
            本棚から外す
          </Button>
        </div>
      )}
    </div>
  );
}
