import { GraphQLError } from 'graphql';

import { type Series, groupIntoSeries, seriesKey } from '@/domain/series';

import type { Resolvers } from './__generated__/resolvers';
import type { BookCatalog } from './catalog/types';
import type { SeriesModel } from './models';
import { decodeSeriesId, encodeSeriesId } from './seriesId';

/** seriesByIds で一度に受け付ける ID の数 */
const MAX_IDS = 100;
/** NDLサーチへ同時に送るリクエストの数（同時リクエスト数に非公開の上限があるため控えめにする） */
const CONCURRENCY = 2;

const withId = (series: Series): SeriesModel => ({
  ...series,
  id: encodeSeriesId({ title: series.title, author: series.author }),
});

async function findSeries(catalog: BookCatalog, id: string): Promise<SeriesModel | null> {
  const identity = decodeSeriesId(id);
  if (!identity) return null;

  const records = await catalog.searchByTitle(identity.title);
  const key = seriesKey(identity.title, identity.author);
  const found = groupIntoSeries(records).find((s) => seriesKey(s.title, s.author) === key);
  // 検索し直すとタイトルの空白の有無が変わることがあるので、ID は受け取ったものを返す
  return found ? { ...found, id } : null;
}

/** 配列を同時実行数を絞って処理する。結果は入力と同じ順に並ぶ */
async function mapWithConcurrency<T, R>(items: readonly T[], limit: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const results = new Array<R>(items.length);
  let next = 0;
  const worker = async () => {
    while (next < items.length) {
      const index = next++;
      results[index] = await fn(items[index]);
    }
  };
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return results;
}

export const resolvers: Resolvers = {
  Query: {
    async searchSeries(_parent, { query }, { catalog }) {
      const trimmed = query.trim();
      if (trimmed === '') return [];
      return groupIntoSeries(await catalog.searchByTitle(trimmed)).map(withId);
    },

    series(_parent, { id }, { catalog }) {
      return findSeries(catalog, id);
    },

    async seriesByIds(_parent, { ids }, { catalog }) {
      const uniqueIds = [...new Set(ids)];
      if (uniqueIds.length > MAX_IDS) {
        throw new GraphQLError(`一度に取得できるシリーズは ${MAX_IDS} 件までです`, {
          extensions: { code: 'BAD_USER_INPUT' },
        });
      }
      const found = await mapWithConcurrency(uniqueIds, CONCURRENCY, (id) => findSeries(catalog, id));
      return found.filter((s): s is SeriesModel => s !== null);
    },
  },

  ReleaseDate: {
    year: (date) => (date.precision === 'UNKNOWN' ? null : date.year),
    month: (date) => (date.precision === 'DAY' || date.precision === 'MONTH' ? date.month : null),
    day: (date) => (date.precision === 'DAY' ? date.day : null),
  },
};
