import { HttpResponse, type RequestHandler } from 'msw';

import type {
  SearchSeriesQuery,
  SearchSeriesQueryVariables,
  SeriesDetailQuery,
  SeriesDetailQueryVariables,
  ShelfSeriesQuery,
  ShelfSeriesQueryVariables,
} from '@/gql/graphql';

import { bff } from './bff';
import { allSeries } from './data/series';

/**
 * Storybook・Jest・Playwright で共用する MSW のハンドラー（ブラウザでも動くもの）。
 * BFF（GraphQL）の応答を、操作名で受け止めて返す。
 */
export const handlers: RequestHandler[] = [
  bff.query<SearchSeriesQuery, SearchSeriesQueryVariables>('SearchSeries', ({ variables }) => {
    const searchSeries = allSeries.filter((s) => s.title.includes(variables.query));
    return HttpResponse.json({ data: { searchSeries } });
  }),
  bff.query<ShelfSeriesQuery, ShelfSeriesQueryVariables>('ShelfSeries', ({ variables }) => {
    const ids = Array.isArray(variables.ids) ? variables.ids : [variables.ids];
    const seriesByIds = ids.flatMap((id) => allSeries.filter((s) => s.id === id));
    return HttpResponse.json({ data: { seriesByIds } });
  }),
  bff.query<SeriesDetailQuery, SeriesDetailQueryVariables>('SeriesDetail', ({ variables }) => {
    const series = allSeries.find((s) => s.id === variables.id) ?? null;
    return HttpResponse.json({ data: { series } });
  }),
];
