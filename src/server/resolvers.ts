import { GraphQLError } from 'graphql';

import { type Series, groupIntoSeries, searchTitleFor, seriesKey } from '@/domain/series';

import type { Resolvers } from './__generated__/resolvers';
import type { BookCatalog } from './catalog/types';
import type { SeriesModel } from './models';
import { decodeSeriesId, encodeSeriesId } from './seriesId';

/** seriesByIds で一度に受け付ける ID の数 */
const MAX_IDS = 100;
/** 検索語の長さの上限。漫画のタイトルとしては十分長く、極端に長い検索語で NDLサーチに負担をかけないようにする */
const MAX_QUERY_LENGTH = 100;
/**
 * シリーズを同時にいくつ取りに行くか。NDLサーチは同時リクエスト数に非公開の上限があり、
 * 続けて送ると失敗することがあったので、1件ずつ順に取る（表示が遅くなる分はキャッシュで補う予定）。
 */
const CONCURRENCY = 1;

const withId = (series: Series): SeriesModel => ({
  ...series,
  id: encodeSeriesId({ title: series.title, author: series.author }),
});

async function findSeries(catalog: BookCatalog, id: string): Promise<SeriesModel | null> {
  const identity = decodeSeriesId(id);
  if (!identity) return null;

  // 副題の書き方が提供元で違うので、副題より前の部分で検索してからキーで絞り込む
  const records = await catalog.searchByTitle(searchTitleFor(identity.title));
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
      if (trimmed.length > MAX_QUERY_LENGTH) {
        throw new GraphQLError(`検索語は ${MAX_QUERY_LENGTH} 文字までです`, { extensions: { code: 'BAD_USER_INPUT' } });
      }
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
