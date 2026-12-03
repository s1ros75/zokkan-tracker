/**
 * @jest-environment node
 */
import 'fake-indexeddb/auto';

import { backupFileName, type BackupFile, createBackup, parseBackup, restoreBackup } from './backup';
import { ZokkanDatabase } from './db';

let db: ZokkanDatabase;

beforeEach(() => {
  // テストごとに別のデータベースを使う
  db = new ZokkanDatabase(`test-${Math.random()}`);
});

afterEach(async () => {
  await db.delete();
});

const frieren = {
  seriesId: 'frieren',
  title: '葬送のフリーレン',
  author: '山田鐘人',
  addedAt: '2026-12-01T00:00:00.000Z',
};
const onePiece = {
  seriesId: 'one-piece',
  title: 'ONE PIECE',
  author: '尾田栄一郎',
  addedAt: '2026-11-01T00:00:00.000Z',
};

function backupOf(series: BackupFile['series']): BackupFile {
  return { app: 'zokkan-tracker', version: 1, exportedAt: '2026-12-03T00:00:00.000Z', series };
}

describe('createBackup', () => {
  it('本棚と持っている巻を、登録した順にまとめる', async () => {
    await db.shelf.bulkPut([frieren, onePiece]);
    await db.ownership.bulkPut([
      { seriesId: 'frieren', ownedNumbers: [1, 2, 3] },
      { seriesId: 'one-piece', ownedNumbers: [1] },
    ]);

    expect(await createBackup(db, new Date('2026-12-03T00:00:00Z'))).toEqual(
      backupOf([
        { ...onePiece, ownedNumbers: [1] },
        { ...frieren, ownedNumbers: [1, 2, 3] },
      ]),
    );
  });

  it('持っている巻の記録がなければ、空の配列にする', async () => {
    await db.shelf.put(frieren);
    const backup = await createBackup(db);
    expect(backup.series[0].ownedNumbers).toEqual([]);
  });

  it('本棚が空なら、シリーズのないバックアップになる', async () => {
    expect((await createBackup(db)).series).toEqual([]);
  });
});

describe('parseBackup', () => {
  it('書き出したファイルは、そのまま読み込める', async () => {
    await db.shelf.put(frieren);
    await db.ownership.put({ seriesId: 'frieren', ownedNumbers: [1, 2] });
    const backup = await createBackup(db);

    expect(parseBackup(JSON.stringify(backup))).toEqual({ ok: true, backup });
  });

  it('JSON でなければ、その理由を返す', () => {
    expect(parseBackup('こんにちは')).toEqual({
      ok: false,
      message: 'バックアップのファイルではありません（JSON として読めませんでした）。',
    });
  });

  it.each([['{}'], ['null'], ['[]'], [JSON.stringify({ app: 'other-app', version: 1 })]])(
    '別のアプリのファイルなら、そう伝える（%s）',
    (text) => {
      expect(parseBackup(text)).toEqual({
        ok: false,
        message: '続刊トラッカーのバックアップのファイルではありません。',
      });
    },
  );

  it('新しい形式のファイルなら、アプリを最新にするよう伝える', () => {
    const result = parseBackup(JSON.stringify({ ...backupOf([]), version: 2 }));
    expect(result.ok).toBe(false);
    expect(!result.ok && result.message).toMatch(/新しい形式/);
  });

  it.each([
    ['巻数が数値でない', { ...frieren, ownedNumbers: ['1'] }],
    ['巻数が0', { ...frieren, ownedNumbers: [0] }],
    ['巻数が小数', { ...frieren, ownedNumbers: [1.5] }],
    ['タイトルが空', { ...frieren, title: '', ownedNumbers: [] }],
    ['登録日が日時でない', { ...frieren, addedAt: '昨日', ownedNumbers: [] }],
    ['シリーズ ID がない', { title: 'x', author: null, addedAt: frieren.addedAt, ownedNumbers: [] }],
  ])('中身が壊れていたら読み込まない（%s）', (_, series) => {
    expect(parseBackup(JSON.stringify(backupOf([series as never])))).toEqual({
      ok: false,
      message: 'バックアップのファイルが壊れているため、読み込めませんでした。',
    });
  });
});

describe('restoreBackup', () => {
  it('空の本棚に、ファイルのシリーズと持っている巻を入れる', async () => {
    const result = await restoreBackup(db, backupOf([{ ...frieren, ownedNumbers: [3, 1, 2, 2] }]));

    expect(result).toEqual({ added: 1, updated: 0 });
    expect(await db.shelf.get('frieren')).toEqual(frieren);
    // 重複を除いて、昇順に並べ直す
    expect(await db.ownership.get('frieren')).toEqual({ seriesId: 'frieren', ownedNumbers: [1, 2, 3] });
  });

  it('同じシリーズは、持っている巻をファイルの内容で置き換え、登録日は早い方を残す', async () => {
    await db.shelf.put({ ...frieren, addedAt: '2026-10-01T00:00:00.000Z' });
    await db.ownership.put({ seriesId: 'frieren', ownedNumbers: [1, 2, 3, 4, 5] });

    const result = await restoreBackup(db, backupOf([{ ...frieren, ownedNumbers: [1, 2] }]));

    expect(result).toEqual({ added: 0, updated: 1 });
    expect((await db.shelf.get('frieren'))?.addedAt).toBe('2026-10-01T00:00:00.000Z');
    expect((await db.ownership.get('frieren'))?.ownedNumbers).toEqual([1, 2]);
  });

  it('ファイルにないシリーズは消さずに残す', async () => {
    await db.shelf.put(onePiece);
    await db.ownership.put({ seriesId: 'one-piece', ownedNumbers: [1] });

    await restoreBackup(db, backupOf([{ ...frieren, ownedNumbers: [] }]));

    expect(await db.shelf.count()).toBe(2);
    expect((await db.ownership.get('one-piece'))?.ownedNumbers).toEqual([1]);
  });
});

describe('backupFileName', () => {
  it('日付の入ったファイル名にする', () => {
    expect(backupFileName('2026-12-03')).toBe('zokkan-tracker-backup-2026-12-03.json');
  });
});
