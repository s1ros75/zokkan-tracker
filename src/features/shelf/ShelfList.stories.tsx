import { delay, HttpResponse } from 'msw';
import { expect } from 'storybook/test';

import { bff } from '../../../mocks/bff';
import preview from '../../../.storybook/preview';
import { storyDatabase } from '../../../.storybook/storyDatabase';

import { ShelfList } from './ShelfList';

const meta = preview.meta({
  title: 'Shelf/ShelfList',
  component: ShelfList,
  args: { today: '2026-12-02' },
});

/** 本棚に3シリーズを入れる（追加した順: ONE PIECE → 猫猫 → フリーレン） */
async function seedShelf(id: string) {
  const db = storyDatabase(id);
  await db.shelf.bulkPut([
    { seriesId: 'one-piece', title: 'ONE PIECE', author: '尾田栄一郎', addedAt: '2026-11-01T00:00:00.000Z' },
    {
      seriesId: 'maomao',
      title: '薬屋のひとりごと : 猫猫の後宮謎解き手帳',
      author: '日向夏',
      addedAt: '2026-11-15T00:00:00.000Z',
    },
    { seriesId: 'frieren', title: '葬送のフリーレン', author: '山田鐘人', addedAt: '2026-12-01T00:00:00.000Z' },
  ]);
  await db.ownership.bulkPut([
    { seriesId: 'one-piece', ownedNumbers: Array.from({ length: 115 }, (_, i) => i + 1) },
    { seriesId: 'maomao', ownedNumbers: [1, 2, 4, 5, 22] },
    { seriesId: 'frieren', ownedNumbers: Array.from({ length: 14 }, (_, i) => i + 1) },
  ]);
}

/** 本棚が空 */
export const Empty = meta.story({
  async play({ canvas }) {
    await expect(await canvas.findByText('本棚はまだ空です。')).toBeVisible();
    await expect(canvas.getByRole('link', { name: '漫画を検索して本棚に追加する' })).toHaveAttribute(
      'href',
      '/search',
    );
  },
});

/** 新しく追加した順に並び、次の巻の状態が出る */
export const WithItems = meta.story({
  async beforeEach({ id }) {
    await seedShelf(id);
  },
  async play({ canvas }) {
    await expect(await canvas.findByRole('heading', { name: '登録しているシリーズ（3件）' })).toBeVisible();
    const titles = canvas.getAllByRole('heading', { level: 3 }).map((h) => h.textContent);
    await expect(titles).toEqual(['葬送のフリーレン', '薬屋のひとりごと : 猫猫の後宮謎解き手帳', 'ONE PIECE']);
    await expect(await canvas.findByText('15巻が発売済みです（2025年12月）')).toBeVisible();
    await expect(canvas.getByText('22巻まで持っています（抜け: 3巻・6巻・7巻・8巻・9巻・10巻・11巻・12巻・13巻・14巻・15巻・16巻・17巻・18巻・19巻・20巻・21巻）')).toBeVisible();
    await expect(canvas.getByText('116巻は2026年12月4日発売')).toBeVisible();
  },
});

/** 最新巻の情報を読み込み中でも、持っている巻はすぐ出る */
export const LoadingLatest = meta.story({
  async beforeEach({ id, msw }) {
    await seedShelf(id);
    msw.use(bff.query('ShelfSeries', () => delay('infinite')));
  },
  async play({ canvas }) {
    await expect(await canvas.findByText('14巻まで持っています')).toBeVisible();
    await expect(canvas.getAllByText('最新巻を確認しています…')).toHaveLength(3);
  },
});

/** 最新巻の情報が取れなくても、持っている巻は出す */
export const LatestError = meta.story({
  async beforeEach({ id, msw }) {
    await seedShelf(id);
    msw.use(bff.query('ShelfSeries', () => HttpResponse.json({ errors: [{ message: 'Unexpected error.' }], data: null })));
  },
  async play({ canvas }) {
    await expect(await canvas.findByRole('alert')).toHaveTextContent('最新巻の情報を取得できませんでした');
    await expect(canvas.getByText('14巻まで持っています')).toBeVisible();
  },
});
