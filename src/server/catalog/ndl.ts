import { XMLParser } from 'fast-xml-parser';

import type { BookRecord } from '@/domain/series';

import { RequestThrottle } from './throttle';
import type { BookCatalog } from './types';

export const NDL_OPENSEARCH_ENDPOINT = 'https://ndlsearch.ndl.go.jp/api/opensearch';

/** 1回の検索で取る件数（NDLサーチ OpenSearch の上限は 500） */
const MAX_RESULTS = 500;

/**
 * 1回のリクエストを待つ時間の上限（ミリ秒）。超えたら失敗にする。
 * NDLサーチは返す件数が多いほど遅く（1件あたり約 0.25 秒）、30 秒では足りない作品があったため 60 秒にしている
 */
const REQUEST_TIMEOUT_MS = 60_000;

/**
 * 資料種別を「図書」に絞る（外部提供インタフェース仕様書 附録２の mediaType）。
 * CD・DVD・雑誌記事などを NDLサーチの側で除くと件数が減り、速くなる（SPY×FAMILY で 42 秒 → 6.6 秒、2026-12-02 検証）。
 * 近刊データ（出版情報登録センター）も「図書」に含まれることを確認している
 */
const MEDIA_TYPE = 'books';

/** NDLサーチへのリクエストの最小間隔（ミリ秒）。このサーバーから送る速さの上限になる */
const MIN_REQUEST_INTERVAL_MS = 500;

/** HTTP 429（リクエストが多すぎる）のとき、何回までやり直すか */
const MAX_RETRIES = 2;
/** やり直すまでに待つ時間の上限（ミリ秒）。Retry-After がこれより長くても、ここで打ち切る */
const MAX_RETRY_WAIT_MS = 5_000;

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Retry-After（秒）から待つ時間を決める。なければ1秒 */
function retryWaitMs(response: Response): number {
  const seconds = Number(response.headers.get('Retry-After'));
  return Math.min(Number.isFinite(seconds) && seconds > 0 ? seconds * 1000 : 1000, MAX_RETRY_WAIT_MS);
}

type TextNode = string | { '#text'?: string; [attribute: string]: unknown };

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '@_',
  // ISBN や巻数の "17" を数値にしない
  parseTagValue: false,
  isArray: (name) =>
    [
      'item',
      'category',
      'dc:creator',
      'dc:identifier',
      'dc:publisher',
      'dc:subject',
      'dcndl:seriesTitle',
      'dcndl:publicationPlace',
    ].includes(name),
});

function text(node: TextNode | undefined): string | undefined {
  if (node === undefined) return undefined;
  const value = typeof node === 'string' ? node : node['#text'];
  return value?.trim() || undefined;
}

type NdlItem = {
  category?: TextNode[];
  'dc:title'?: TextNode;
  'dcndl:volume'?: TextNode;
  'dc:creator'?: TextNode[];
  'dc:publisher'?: TextNode[];
  'dc:identifier'?: TextNode[];
  'dcterms:issued'?: TextNode;
  'dc:subject'?: TextNode[];
  'dcndl:seriesTitle'?: TextNode[];
  'dcndl:publicationPlace'?: TextNode[];
};

/** 分類を「分類法:コード」の形にする。例: xsi:type="dcndl:NDC10" の 726.1 → "NDC10:726.1"。分類法のないもの（件名）は除く */
function subjects(nodes: TextNode[] = []): string[] {
  return nodes.flatMap((node) => {
    if (typeof node !== 'object') return [];
    const scheme = String(node['@_xsi:type'] ?? '')
      .split(':')
      .pop();
    const code = text(node);
    return scheme && code ? [`${scheme}:${code}`] : [];
  });
}

/** NDLサーチ OpenSearch の応答（RSS）から、図書の書誌データと、ヒットした全件数を取り出す */
export function parseNdlOpenSearch(xml: string): { records: BookRecord[]; totalResults: number } {
  const channel = parser.parse(xml)?.rss?.channel;
  const items: NdlItem[] = channel?.item ?? [];
  const totalResults = Number(text(channel?.['openSearch:totalResults'])) || 0;

  const records = items.flatMap((item): BookRecord[] => {
    const categories = (item.category ?? []).map(text);
    const title = text(item['dc:title']);
    if (!categories.includes('図書') || !title) return [];

    const isbn = (item['dc:identifier'] ?? []).find(
      (node) => typeof node === 'object' && String(node['@_xsi:type'] ?? '').includes('ISBN'),
    );

    return [
      {
        title,
        volumeField: text(item['dcndl:volume']),
        creators: (item['dc:creator'] ?? []).map(text).filter((v): v is string => v !== undefined),
        publisher: text(item['dc:publisher']?.[0]),
        isbn: text(isbn),
        issued: text(item['dcterms:issued']),
        subjects: subjects(item['dc:subject']),
        labels: (item['dcndl:seriesTitle'] ?? []).map(text).filter((v): v is string => v !== undefined),
        publicationPlaces: (item['dcndl:publicationPlace'] ?? [])
          .map(text)
          .filter((v): v is string => v !== undefined),
      },
    ];
  });
  return { records, totalResults };
}

/** 国立国会図書館サーチ（OpenSearch）を使う書誌カタログ */
export class NdlCatalog implements BookCatalog {
  // fetch は呼び出すたびに参照する（生成時に掴むと、あとから MSW が差し替えた fetch が使われない）
  constructor(
    private readonly fetchFn?: typeof fetch,
    private readonly wait: (ms: number) => Promise<unknown> = sleep,
    // NDLサーチへのリクエストは1件ずつ、間隔を空けて送る（大量アクセスで遮断されないように）
    private readonly throttle: RequestThrottle = new RequestThrottle(MIN_REQUEST_INTERVAL_MS),
  ) {}

  /**
   * タイトルで検索する。
   *
   * 1. まず絞り込みなしで検索する。近刊データも含まれ、件数の少ない作品なら古い巻まで取れる
   * 2. ヒットが上限 500 件を超えたときだけ、dpid=jpro（出版情報登録センターと連携したデータ）でも検索してつなげる。
   *    「ONE PIECE」のように関連本が多い作品は、絞り込みなしだと 500 件に本編が1冊も入らない（2026-12-02 検証、全 2,626 件）。
   *    jpro に絞ると 397 件になり、67巻以降と近刊が取れる。
   *    ただし jpro の検索は遅い（『葬送のフリーレン』で 43 秒。絞り込みなしは 3.6 秒）ので、必要なときだけにする
   *
   * どちらの検索も、資料種別を「図書」に絞る（MEDIA_TYPE）
   *
   * 重複は groupIntoSeries が ISBN でまとめる。
   * NDLサーチは同時リクエスト数に上限があり、続けて送ると失敗することがあったので、1回ずつ順に送る。
   */
  async searchByTitle(title: string): Promise<BookRecord[]> {
    const all = await this.fetchPage(title);
    if (all.totalResults <= MAX_RESULTS) return all.records;

    const jpro = await this.fetchPage(title, { dpid: 'jpro' });
    return [...all.records, ...jpro.records];
  }

  private async fetchPage(
    title: string,
    extraParams: Record<string, string> = {},
  ): Promise<{ records: BookRecord[]; totalResults: number }> {
    const url = new URL(NDL_OPENSEARCH_ENDPOINT);
    url.searchParams.set('title', title);
    url.searchParams.set('cnt', String(MAX_RESULTS));
    url.searchParams.set('mediatype', MEDIA_TYPE);
    for (const [key, value] of Object.entries(extraParams)) url.searchParams.set(key, value);

    const doFetch = this.fetchFn ?? fetch;
    for (let attempt = 0; ; attempt++) {
      const response = await this.throttle.run(() =>
        doFetch(url, {
          headers: { Accept: 'application/rss+xml' },
          signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
        }),
      );
      if (response.status === 429 && attempt < MAX_RETRIES) {
        await this.wait(retryWaitMs(response));
        continue;
      }
      if (!response.ok) {
        throw new Error(`NDLサーチの検索に失敗しました（HTTP ${response.status}）`);
      }
      return parseNdlOpenSearch(await response.text());
    }
  }
}
