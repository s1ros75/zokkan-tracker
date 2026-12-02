import { HttpResponse, type RequestHandler } from 'msw';

import type { SearchSeriesQuery, SearchSeriesQueryVariables } from '@/gql/graphql';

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
];
