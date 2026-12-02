import { delay, HttpResponse } from 'msw';
import { expect } from 'storybook/test';

import { bff } from '../../../mocks/bff';
import preview from '../../../.storybook/preview';
import { storyDatabase } from '../../../.storybook/storyDatabase';

import { HomeUpcoming } from './HomeUpcoming';

const meta = preview.meta({
  title: 'Home/HomeUpcoming',
  component: HomeUpcoming,
  args: { today: '2026-12-02' },
});

const upTo = (n: number) => Array.from({ length: n }, (_, i) => i + 1);

/** 本棚に3シリーズを入れる。持っている巻は、各区分に1件ずつ入るようにする */
async function seedShelf(storyId: string, owned: { frieren: number; onePiece: number; maomao: number }) {
  const db = storyDatabase(storyId);
  await db.shelf.bulkPut([
    { seriesId: 'frieren', title: '葬送のフリーレン', author: '山田鐘人', addedAt: '2026-12-01T00:00:00.000Z' },
    { seriesId: 'one-piece', title: 'ONE PIECE', author: '尾田栄一郎', addedAt: '2026-11-01T00:00:00.000Z' },
    {
      seriesId: 'maomao',
      title: '薬屋のひとりごと : 猫猫の後宮謎解き手帳',
      author: '日向夏',
      addedAt: '2026-11-15T00:00:00.000Z',
    },
  ]);
  await db.ownership.bulkPut([
    { seriesId: 'frieren', ownedNumbers: upTo(owned.frieren) },
    { seriesId: 'one-piece', ownedNumbers: upTo(owned.onePiece) },
    { seriesId: 'maomao', ownedNumbers: upTo(owned.maomao) },
  ]);
}

/** 区分ごとに並ぶ。空の区分（それ以降・未定）は見出しごと出ない */
export const Grouped = meta.story({
  async beforeEach({ id }) {
    await seedShelf(id, { frieren: 14, onePiece: 115, maomao: 22 });
  },
  async play({ canvas }) {
    await expect(await canvas.findByRole('heading', { name: '発売済み・未購入（1件）' })).toBeVisible();
    const soon = canvas.getByRole('region', { name: '30日以内に発売（2件）' });
    // 発売日の近い順（ONE PIECE 12月4日 → 猫猫 12月14日）
    await expect(soon).toHaveTextContent(/ONE PIECE.*116巻.*薬屋のひとりごと.*23巻（特装版）/);
    await expect(canvas.queryByRole('heading', { name: /それ以降に発売/ })).toBeNull();
    await expect(canvas.queryByRole('heading', { name: /発売日未定/ })).toBeNull();
  },
});

/** すべて最新巻まで持っている */
export const AllUpToDate = meta.story({
  async beforeEach({ id }) {
    await seedShelf(id, { frieren: 15, onePiece: 116, maomao: 23 });
  },
  async play({ canvas }) {
    await expect(await canvas.findByText(/分かっている最新巻まですべて持っています/)).toBeVisible();
  },
});

/** 本棚が空 */
export const EmptyShelf = meta.story({
  async play({ canvas }) {
    await expect(await canvas.findByRole('link', { name: '漫画を検索して本棚に追加する' })).toBeVisible();
  },
});

/** 次の巻を確認中 */
export const Loading = meta.story({
  async beforeEach({ id, msw }) {
    await seedShelf(id, { frieren: 14, onePiece: 115, maomao: 22 });
    msw.use(bff.query('ShelfSeries', () => delay('infinite')));
  },
  async play({ canvas }) {
    // 先に「本棚を読み込んでいます…」が出るので、目的の文言が出るまで待つ
    await expect(await canvas.findByText('次の巻の発売日を確認しています…')).toBeVisible();
  },
});

/** 次の巻の情報が取れない */
export const LoadError = meta.story({
  async beforeEach({ id, msw }) {
    await seedShelf(id, { frieren: 14, onePiece: 115, maomao: 22 });
    msw.use(
      bff.query('ShelfSeries', () => HttpResponse.json({ errors: [{ message: 'Unexpected error.' }], data: null })),
    );
  },
  async play({ canvas }) {
    await expect(await canvas.findByRole('alert')).toHaveTextContent('次の巻の情報を取得できませんでした');
  },
});
