import { readFileSync } from 'node:fs';
import path from 'node:path';

import { http, HttpResponse } from 'msw';

import { NDL_OPENSEARCH_ENDPOINT } from '@/server/catalog/ndl';

/**
 * NDLサーチ OpenSearch のモック（Node.js 専用。Jest と Playwright 実行時の Next.js サーバーで使う）。
 * 応答は 2026-12-02 に実際の API から取った XML を、テストに必要な分だけ残したもの。
 */
// __dirname は Next.js のサーバーにまとめられると変わるので、プロジェクトのルートから辿る
const fixture = (name: string) => readFileSync(path.join(process.cwd(), 'mocks', 'fixtures', name), 'utf-8');

/** 本は返さず、ヒットした全件数だけを返す応答 */
const resultWithoutItems = (totalResults: number) => `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:openSearch="http://a9.com/-/spec/opensearchrss/1.0/"><channel>
<openSearch:totalResults>${totalResults}</openSearch:totalResults></channel></rss>`;

const EMPTY_RESULT = resultWithoutItems(0);

export const ndlHandlers = [
  http.get(NDL_OPENSEARCH_ENDPOINT, ({ request }) => {
    const params = new URL(request.url).searchParams;
    const title = params.get('title') ?? '';
    const isJpro = params.get('dpid') === 'jpro';
    const headers = { 'Content-Type': 'application/rss+xml; charset=utf-8' };

    // 実際の NDLサーチと同じく、「ONE PIECE」は全 2,626 件ヒットして本編が上限 500 件に入らず、jpro に絞ると取れる
    if (title.includes('ONE PIECE')) {
      return new HttpResponse(isJpro ? fixture('ndl-one-piece.xml') : resultWithoutItems(2626), { headers });
    }
    if (title.includes('葬送のフリーレン')) return new HttpResponse(fixture('ndl-frieren.xml'), { headers });
    if (title.includes('薬屋のひとりごと')) return new HttpResponse(fixture('ndl-kusuriya.xml'), { headers });
    if (title.includes('SPY×FAMILY')) return new HttpResponse(fixture('ndl-spy-family.xml'), { headers });
    if (title.includes('障害テスト')) return new HttpResponse('Service Unavailable', { status: 503 });
    return new HttpResponse(EMPTY_RESULT, { headers });
  }),
];
