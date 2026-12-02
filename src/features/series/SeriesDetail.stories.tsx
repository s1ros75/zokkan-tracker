import { delay, HttpResponse } from 'msw';
import { expect, screen, waitFor } from 'storybook/test';

import { bff } from '../../../mocks/bff';
import preview from '../../../.storybook/preview';
import { storyDatabase } from '../../../.storybook/storyDatabase';

import { SeriesDetail } from './SeriesDetail';

const meta = preview.meta({
  title: 'Series/SeriesDetail',
  component: SeriesDetail,
  args: { id: 'frieren', today: '2026-12-02' },
});

/** 『葬送のフリーレン』を、1〜13巻と15巻を持っている状態で本棚に入れる（14巻が抜けている） */
async function seedFrieren(storyId: string) {
  const db = storyDatabase(storyId);
  await db.shelf.put({ seriesId: 'frieren', title: '葬送のフリーレン', author: '山田鐘人', addedAt: '2026-12-01T00:00:00.000Z' });
  await db.ownership.put({ seriesId: 'frieren', ownedNumbers: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 15] });
}

/** 本棚にあるシリーズ。巻ごとに付け外しでき、すぐ保存される */
export const OnShelf = meta.story({
  async beforeEach({ id }) {
    await seedFrieren(id);
  },
  async play({ canvas, userEvent, id }) {
    await expect(await canvas.findByRole('heading', { level: 1, name: '葬送のフリーレン' })).toBeVisible();
    await expect(canvas.getByText('15巻まで持っています（抜け: 14巻）')).toBeVisible();

    // 書誌データにある巻（14・15巻）も、ない巻（1〜13巻）も、新しい順に並ぶ
    const boxes = canvas.getAllByRole('checkbox');
    await expect(boxes).toHaveLength(15);
    const vol14 = canvas.getByRole('checkbox', { name: /^14巻/ });
    await expect(vol14).not.toBeChecked();

    // チェックはデータベースへの保存が終わってから反映される
    await userEvent.click(vol14);
    await waitFor(() => expect(vol14).toBeChecked());
    await expect(await canvas.findByText('15巻まで持っています')).toBeVisible();
    await waitFor(async () => expect((await storyDatabase(id).ownership.get('frieren'))?.ownedNumbers).toContain(14));
  },
});

/** 本棚にないシリーズ。チェックの代わりに「本棚に追加」を出す */
export const NotOnShelf = meta.story({
  async play({ canvas }) {
    await expect(await canvas.findByRole('heading', { level: 1, name: '葬送のフリーレン' })).toBeVisible();
    // ボタンは、本棚にあるかどうかを確かめてから出る
    await expect(await canvas.findByRole('button', { name: '本棚に追加' })).toBeVisible();
    await expect(canvas.queryAllByRole('checkbox')).toHaveLength(0);
    await expect(canvas.getByText('15巻')).toBeVisible();
  },
});

/** 発売前の巻と特装版のある巻 */
export const UpcomingAndSpecialEdition = meta.story({
  args: { id: 'maomao' },
  async play({ canvas }) {
    await expect(await canvas.findByText('2026年12月14日')).toBeVisible();
    await expect(canvas.getByText('発売予定')).toBeVisible();
    await expect(canvas.getByText('特装版あり')).toBeVisible();
  },
});

/** 本棚から外す（確認してから） */
export const RemoveFromShelf = meta.story({
  async beforeEach({ id }) {
    await seedFrieren(id);
    const original = window.confirm;
    window.confirm = () => true;
    return () => {
      window.confirm = original;
    };
  },
  async play({ canvas, userEvent, id }) {
    await userEvent.click(await canvas.findByRole('button', { name: '本棚から外す' }));
    await expect(await canvas.findByRole('button', { name: '本棚に追加' })).toBeVisible();
    await expect(await storyDatabase(id).shelf.get('frieren')).toBeUndefined();
  },
});

/** 確認でキャンセルしたら外さない */
export const RemoveCancelled = meta.story({
  async beforeEach({ id }) {
    await seedFrieren(id);
    const original = window.confirm;
    window.confirm = () => false;
    return () => {
      window.confirm = original;
    };
  },
  async play({ canvas, userEvent, id }) {
    await userEvent.click(await canvas.findByRole('button', { name: '本棚から外す' }));
    await expect(canvas.getByRole('button', { name: '本棚から外す' })).toBeVisible();
    await expect(await storyDatabase(id).shelf.get('frieren')).toBeDefined();
  },
});

/** 見つからない ID */
export const NotFound = meta.story({
  args: { id: 'unknown' },
  async play({ canvas }) {
    await expect(await canvas.findByRole('heading', { name: 'シリーズが見つかりませんでした' })).toBeVisible();
  },
});

/** 読み込み中 */
export const Loading = meta.story({
  beforeEach({ msw }) {
    msw.use(bff.query('SeriesDetail', () => delay('infinite')));
  },
  async play({ canvas }) {
    await expect(await canvas.findByRole('status')).toHaveTextContent('シリーズの情報を読み込んでいます…');
  },
});

/** 取得に失敗 */
export const LoadError = meta.story({
  beforeEach({ msw }) {
    msw.use(bff.query('SeriesDetail', () => HttpResponse.json({ errors: [{ message: 'Unexpected error.' }], data: null })));
  },
  async play({ canvas }) {
    await expect(await canvas.findByRole('alert')).toHaveTextContent('シリーズの情報を取得できませんでした');
    await expect(screen.getByRole('button', { name: 'もう一度読み込む' })).toBeVisible();
  },
});
