import { XMLParser } from 'fast-xml-parser';

import type { BookRecord } from '@/domain/series';

import type { BookCatalog } from './types';

export const NDL_OPENSEARCH_ENDPOINT = 'https://ndlsearch.ndl.go.jp/api/opensearch';

/** 1回の検索で取る件数（NDLサーチ OpenSearch の上限は 500） */
const MAX_RESULTS = 500;

type TextNode = string | { '#text'?: string; [attribute: string]: unknown };

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '@_',
  // ISBN や巻数の "17" を数値にしない
  parseTagValue: false,
  isArray: (name) => ['item', 'category', 'dc:creator', 'dc:identifier', 'dc:publisher'].includes(name),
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
};

/** NDLサーチ OpenSearch の応答（RSS）から、図書の書誌データを取り出す */
export function parseNdlOpenSearch(xml: string): BookRecord[] {
  const items: NdlItem[] = parser.parse(xml)?.rss?.channel?.item ?? [];

  return items.flatMap((item): BookRecord[] => {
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
      },
    ];
  });
}

/** 国立国会図書館サーチ（OpenSearch）を使う書誌カタログ */
export class NdlCatalog implements BookCatalog {
  // fetch は呼び出すたびに参照する（生成時に掴むと、あとから MSW が差し替えた fetch が使われない）
  constructor(private readonly fetchFn?: typeof fetch) {}

  async searchByTitle(title: string): Promise<BookRecord[]> {
    const url = new URL(NDL_OPENSEARCH_ENDPOINT);
    url.searchParams.set('title', title);
    url.searchParams.set('cnt', String(MAX_RESULTS));

    const doFetch = this.fetchFn ?? fetch;
    const response = await doFetch(url, { headers: { Accept: 'application/rss+xml' } });
    if (!response.ok) {
      throw new Error(`NDLサーチの検索に失敗しました（HTTP ${response.status}）`);
    }
    return parseNdlOpenSearch(await response.text());
  }
}
