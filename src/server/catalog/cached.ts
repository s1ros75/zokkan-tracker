import type { BookRecord } from '@/domain/series';

import type { BookCatalog } from './types';

export type CachedCatalogOptions = {
  /** 結果を使い回す時間（ミリ秒） */
  ttlMs: number;
  /** 覚えておく検索語の数。超えたら、いちばん長く使われていないものから捨てる */
  maxEntries: number;
  /** 現在時刻。テストで時計を進められるように差し替えられる */
  now?: () => number;
};

type Entry = { promise: Promise<BookRecord[]>; expiresAt: number };

/**
 * 書誌カタログの結果を、検索語ごとにしばらく覚えておく。
 *
 * - NDLサーチには同時リクエスト数の上限があり、短い時間に何度も送ると HTTP 429 になるため
 * - 同じ検索語の問い合わせが同時に来たら、NDLサーチへのリクエストは1回だけにする（進行中の結果を共有する）
 * - 失敗した結果は覚えない（次の問い合わせでやり直す）
 *
 * サーバーのメモリに置くので、サーバーが再起動したり、サーバーレスで別のインスタンスに振り分けられたりすると引き継がれない。
 * Next.js の 'use cache' の既定（メモリ）と同じ性質だが、こちらは Jest でテストでき、Next.js に依存しない。
 */
export class CachedCatalog implements BookCatalog {
  // Map は追加した順を保つので、使うたびに入れ直して「最近使った順」にする（先頭がいちばん古い）
  private readonly entries = new Map<string, Entry>();
  private readonly now: () => number;

  constructor(
    private readonly inner: BookCatalog,
    private readonly options: CachedCatalogOptions,
  ) {
    this.now = options.now ?? Date.now;
  }

  searchByTitle(title: string): Promise<BookRecord[]> {
    const key = title.normalize('NFKC').trim();
    const cached = this.entries.get(key);
    if (cached && cached.expiresAt > this.now()) {
      this.entries.delete(key);
      this.entries.set(key, cached);
      return cached.promise;
    }

    const promise = this.inner.searchByTitle(title).catch((error: unknown) => {
      // 失敗した結果は覚えない。ただし、その間に新しい結果が入っていたら消さない
      if (this.entries.get(key)?.promise === promise) this.entries.delete(key);
      throw error;
    });
    this.entries.delete(key);
    this.entries.set(key, { promise, expiresAt: this.now() + this.options.ttlMs });
    this.evict();
    return promise;
  }

  private evict(): void {
    while (this.entries.size > this.options.maxEntries) {
      const oldest = this.entries.keys().next().value;
      if (oldest === undefined) return;
      this.entries.delete(oldest);
    }
  }
}
