import type { BookRecord } from '@/domain/series';

import { CachedCatalog } from './cached';
import type { BookCatalog } from './types';

const HOUR = 60 * 60 * 1000;

/** 呼ばれた検索語を記録する、偽の書誌カタログ */
class FakeCatalog implements BookCatalog {
  calls: string[] = [];
  failNext = false;
  private pending: (() => void)[] = [];
  /** true にすると、release() を呼ぶまで結果を返さない */
  hold = false;

  async searchByTitle(title: string): Promise<BookRecord[]> {
    this.calls.push(title);
    if (this.hold) await new Promise<void>((resolve) => this.pending.push(resolve));
    if (this.failNext) {
      this.failNext = false;
      throw new Error('HTTP 429');
    }
    return [{ title, creators: [] }];
  }

  release(): void {
    this.pending.splice(0).forEach((resolve) => resolve());
  }
}

function setup(maxEntries = 10) {
  let now = 0;
  const inner = new FakeCatalog();
  const catalog = new CachedCatalog(inner, { ttlMs: 6 * HOUR, maxEntries, now: () => now });
  return { inner, catalog, advance: (ms: number) => (now += ms) };
}

describe('CachedCatalog', () => {
  it('同じ検索語は2回目から覚えた結果を返す', async () => {
    const { inner, catalog } = setup();
    const first = await catalog.searchByTitle('ONE PIECE');
    const second = await catalog.searchByTitle('ONE PIECE');
    expect(second).toBe(first);
    expect(inner.calls).toEqual(['ONE PIECE']);
  });

  it('前後の空白と全角半角の違いは同じ検索語とみなす', async () => {
    const { inner, catalog } = setup();
    await catalog.searchByTitle('ONE PIECE');
    await catalog.searchByTitle('  ＯＮＥ　ＰＩＥＣＥ ');
    expect(inner.calls).toHaveLength(1);
  });

  it('6時間たったら取り直す', async () => {
    const { inner, catalog, advance } = setup();
    await catalog.searchByTitle('ONE PIECE');
    advance(6 * HOUR - 1);
    await catalog.searchByTitle('ONE PIECE');
    expect(inner.calls).toHaveLength(1);

    advance(1);
    await catalog.searchByTitle('ONE PIECE');
    expect(inner.calls).toHaveLength(2);
  });

  it('同じ検索語が同時に来たら、リクエストは1回だけ', async () => {
    const { inner, catalog } = setup();
    inner.hold = true;
    const both = Promise.all([catalog.searchByTitle('薬屋のひとりごと'), catalog.searchByTitle('薬屋のひとりごと')]);
    inner.release();
    const [a, b] = await both;
    expect(a).toBe(b);
    expect(inner.calls).toEqual(['薬屋のひとりごと']);
  });

  it('失敗した結果は覚えず、次はやり直す', async () => {
    const { inner, catalog } = setup();
    inner.failNext = true;
    await expect(catalog.searchByTitle('ONE PIECE')).rejects.toThrow('HTTP 429');

    await expect(catalog.searchByTitle('ONE PIECE')).resolves.toHaveLength(1);
    expect(inner.calls).toHaveLength(2);
  });

  it('上限を超えたら、いちばん長く使われていない検索語から捨てる', async () => {
    const { inner, catalog } = setup(2);
    await catalog.searchByTitle('A');
    await catalog.searchByTitle('B');
    await catalog.searchByTitle('A'); // A を最近使ったことにする
    await catalog.searchByTitle('C'); // B が捨てられる

    inner.calls = [];
    await catalog.searchByTitle('A');
    await catalog.searchByTitle('C');
    expect(inner.calls).toEqual([]);

    await catalog.searchByTitle('B');
    expect(inner.calls).toEqual(['B']);
  });
});
