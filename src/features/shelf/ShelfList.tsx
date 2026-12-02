'use client';

import { useQuery } from '@apollo/client/react';
import { useLiveQuery } from 'dexie-react-hooks';
import Link from 'next/link';
import { useMemo } from 'react';

import { getFragmentData } from '@/gql';
import { fromGraphQLReleaseDate, todayInJapan } from '@/lib/releaseDate';
import { useDatabase } from '@/storage/DatabaseProvider';

import { ShelfItemCard } from './ShelfItemCard';
import { SHELF_ITEM_FRAGMENT, SHELF_SERIES } from './shelfSeries';
import { type SummaryVolume, summarizeShelfItem } from './summarizeShelfItem';

/**
 * S03 本棚の一覧。
 * タイトル・著者・持っている巻はブラウザのデータベースから出すので、最新巻の情報が取れなくても一覧は出る。
 */
export function ShelfList({ today: todayProp }: { today?: string }) {
  const db = useDatabase();

  // 新しく追加した順
  const items = useLiveQuery(async () => {
    const entries = await db.shelf.orderBy('addedAt').reverse().toArray();
    const ownerships = await db.ownership.bulkGet(entries.map((e) => e.seriesId));
    return entries.map((entry, i) => ({ entry, ownedNumbers: ownerships[i]?.ownedNumbers ?? [] }));
  }, [db]);

  const ids = useMemo(() => items?.map((i) => i.entry.seriesId) ?? [], [items]);
  const { data, loading, error } = useQuery(SHELF_SERIES, { variables: { ids }, skip: ids.length === 0 });

  const volumesById = useMemo(() => {
    const map = new Map<string, SummaryVolume[]>();
    for (const series of data?.seriesByIds ?? []) {
      const { volumes } = getFragmentData(SHELF_ITEM_FRAGMENT, series);
      map.set(
        series.id,
        volumes.map((v) => ({ ...v, releaseDate: fromGraphQLReleaseDate(v.releaseDate) })),
      );
    }
    return map;
  }, [data]);

  if (items === undefined) {
    return (
      <p role="status" className="text-gray-700">
        本棚を読み込んでいます…
      </p>
    );
  }

  if (items.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-gray-300 bg-white p-6 text-center">
        <p className="text-gray-800">本棚はまだ空です。</p>
        <p className="mt-2">
          <Link href="/search" className="font-semibold text-blue-800 underline underline-offset-2">
            漫画を検索して本棚に追加する
          </Link>
        </p>
      </div>
    );
  }

  // 今日の日付は、本棚を読み込んだあと（ブラウザの中）でだけ求める。
  // Next.js は画面を前もって生成するときに new Date() を使うことを禁止しているため（生成時の日付で固まってしまう）
  const today = todayProp ?? todayInJapan();

  return (
    <section aria-labelledby="shelf-heading">
      <h2 id="shelf-heading" className="text-lg font-bold text-gray-900">
        登録しているシリーズ（{items.length}件）
      </h2>
      {error && (
        <p role="alert" className="mt-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
          最新巻の情報を取得できませんでした。持っている巻だけを表示しています。
        </p>
      )}
      <ul className="mt-3 flex flex-col gap-3">
        {items.map(({ entry, ownedNumbers }) => (
          <li key={entry.seriesId}>
            <ShelfItemCard
              title={entry.title}
              author={entry.author}
              href={`/series/${encodeURIComponent(entry.seriesId)}`}
              summary={summarizeShelfItem(ownedNumbers, volumesById.get(entry.seriesId), today)}
              loadingLatest={loading}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
