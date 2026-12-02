'use client';

import { useQuery } from '@apollo/client/react';
import { useLiveQuery } from 'dexie-react-hooks';
import { useMemo } from 'react';

import { getFragmentData } from '@/gql';
import { fromGraphQLReleaseDate } from '@/lib/releaseDate';
import type { ShelfEntry } from '@/storage/db';
import { useDatabase } from '@/storage/DatabaseProvider';

import { SHELF_ITEM_FRAGMENT, SHELF_SERIES } from './shelfSeries';
import type { SummaryVolume } from './summarizeShelfItem';

export type ShelfItem = { entry: ShelfEntry; ownedNumbers: number[] };

/**
 * 本棚（ブラウザのデータベース）と、各シリーズの最新の巻（BFF）をまとめて読む。本棚とホームで使う。
 *
 * - items: 新しく追加した順。読み込み中は undefined
 * - volumesById: BFF から取れたシリーズの巻。取れていないシリーズは入らない
 */
export function useShelfItems() {
  const db = useDatabase();

  const items = useLiveQuery(async (): Promise<ShelfItem[]> => {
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

  return { items, volumesById, loadingLatest: loading, latestError: error };
}
