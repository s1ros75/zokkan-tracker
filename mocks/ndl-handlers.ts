import { readFileSync } from 'node:fs';
import path from 'node:path';

import { http, HttpResponse } from 'msw';

import { NDL_OPENSEARCH_ENDPOINT } from '@/server/catalog/ndl';

/**
 * NDLサーチ OpenSearch のモック（Node.js 専用。Jest と Playwright 実行時の Next.js サーバーで使う）。
 * 応答は 2026-12-02 に実際の API から取った XML を、テストに必要な分だけ残したもの。
 */
const fixture = (name: string) => readFileSync(path.join(__dirname, 'fixtures', name), 'utf-8');

const EMPTY_RESULT = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:openSearch="http://a9.com/-/spec/opensearchrss/1.0/"><channel>
<openSearch:totalResults>0</openSearch:totalResults></channel></rss>`;

export const ndlHandlers = [
  http.get(NDL_OPENSEARCH_ENDPOINT, ({ request }) => {
    const title = new URL(request.url).searchParams.get('title') ?? '';
    const headers = { 'Content-Type': 'application/rss+xml; charset=utf-8' };

    if (title.includes('ONE PIECE')) return new HttpResponse(fixture('ndl-one-piece.xml'), { headers });
    if (title.includes('葬送のフリーレン')) return new HttpResponse(fixture('ndl-frieren.xml'), { headers });
    if (title.includes('障害テスト')) return new HttpResponse('Service Unavailable', { status: 503 });
    return new HttpResponse(EMPTY_RESULT, { headers });
  }),
];
