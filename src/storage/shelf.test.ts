/**
 * @jest-environment node
 */
import 'fake-indexeddb/auto';

import { ZokkanDatabase } from './db';
import { addToShelf, removeFromShelf, setVolumeOwned } from './shelf';

let db: ZokkanDatabase;

beforeEach(() => {
  // テストごとに別のデータベースを使う
  db = new ZokkanDatabase(`test-${Math.random()}`);
});

afterEach(async () => {
  await db.delete();
});

const frieren = { seriesId: 'frieren', title: '葬送のフリーレン', author: '山田鐘人' };

describe('addToShelf', () => {
  it('本棚に登録し、1巻から指定の巻までを持っていることにする', async () => {
    await addToShelf(db, { ...frieren, ownedUpTo: 3 }, new Date('2026-12-02T10:00:00Z'));

    expect(await db.shelf.get('frieren')).toEqual({ ...frieren, addedAt: '2026-12-02T10:00:00.000Z' });
    expect(await db.ownership.get('frieren')).toEqual({ seriesId: 'frieren', ownedNumbers: [1, 2, 3] });
  });

  it('0巻なら、本棚には入れて持っている巻は空にする', async () => {
    await addToShelf(db, { ...frieren, ownedUpTo: 0 });
    expect(await db.shelf.get('frieren')).toBeDefined();
    expect(await db.ownership.get('frieren')).toEqual({ seriesId: 'frieren', ownedNumbers: [] });
  });

  it('もう一度登録したら、登録日は残して持っている巻を置き換える', async () => {
    await addToShelf(db, { ...frieren, ownedUpTo: 3 }, new Date('2026-12-02T10:00:00Z'));
    await addToShelf(db, { ...frieren, ownedUpTo: 5 }, new Date('2026-12-10T10:00:00Z'));

    expect((await db.shelf.get('frieren'))?.addedAt).toBe('2026-12-02T10:00:00.000Z');
    expect((await db.ownership.get('frieren'))?.ownedNumbers).toEqual([1, 2, 3, 4, 5]);
  });
});

describe('setVolumeOwned', () => {
  it('1冊ずつ付け外しでき、巻数の順に並べて保存する', async () => {
    await addToShelf(db, { ...frieren, ownedUpTo: 3 });
    await setVolumeOwned(db, 'frieren', 5, true);
    await setVolumeOwned(db, 'frieren', 2, false);
    expect((await db.ownership.get('frieren'))?.ownedNumbers).toEqual([1, 3, 5]);
  });

  it('同じ巻を2回付けても1つだけ', async () => {
    await addToShelf(db, { ...frieren, ownedUpTo: 1 });
    await setVolumeOwned(db, 'frieren', 1, true);
    expect((await db.ownership.get('frieren'))?.ownedNumbers).toEqual([1]);
  });

  it('本棚にないシリーズなら何もしない', async () => {
    expect(await setVolumeOwned(db, 'frieren', 1, true)).toBe(false);
    expect(await db.ownership.get('frieren')).toBeUndefined();
  });
});

describe('removeFromShelf', () => {
  it('本棚の登録と、持っている巻の記録を消す', async () => {
    await addToShelf(db, { ...frieren, ownedUpTo: 3 });
    await removeFromShelf(db, 'frieren');
    expect(await db.shelf.get('frieren')).toBeUndefined();
    expect(await db.ownership.get('frieren')).toBeUndefined();
  });
});
