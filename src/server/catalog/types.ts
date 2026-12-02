import type { BookRecord } from '@/domain/series';

/**
 * 書誌カタログ。書誌 API ごとの違いをここで吸収する。
 * リゾルバーはこのインターフェースだけを知っていて、どの API を使うかは知らない。
 */
export interface BookCatalog {
  /** タイトルで検索し、図書だけを返す */
  searchByTitle(title: string): Promise<BookRecord[]>;
}
