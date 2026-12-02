import type { ZokkanDatabase } from './db';

export type AddToShelfInput = {
  seriesId: string;
  title: string;
  author: string | null;
  /** 何巻まで持っているか。0 なら1冊も持っていない */
  ownedUpTo: number;
};

/**
 * 1冊ぶんの「持っている」を付け外しする。本棚にないシリーズなら何もしない（false を返す）。
 */
export async function setVolumeOwned(
  db: ZokkanDatabase,
  seriesId: string,
  volumeNumber: number,
  owned: boolean,
): Promise<boolean> {
  return db.transaction('rw', db.shelf, db.ownership, async () => {
    if (!(await db.shelf.get(seriesId))) return false;
    const current = (await db.ownership.get(seriesId))?.ownedNumbers ?? [];
    const next = new Set(current);
    if (owned) next.add(volumeNumber);
    else next.delete(volumeNumber);
    await db.ownership.put({ seriesId, ownedNumbers: [...next].sort((a, b) => a - b) });
    return true;
  });
}

/** 本棚から外す。持っている巻の記録も消す */
export async function removeFromShelf(db: ZokkanDatabase, seriesId: string): Promise<void> {
  await db.transaction('rw', db.shelf, db.ownership, async () => {
    await db.shelf.delete(seriesId);
    await db.ownership.delete(seriesId);
  });
}

/**
 * シリーズを本棚に登録し、1巻から ownedUpTo 巻までを「持っている」にする。
 * すでに登録されていれば、登録日はそのままにして、持っている巻を置き換える。
 */
export async function addToShelf(db: ZokkanDatabase, input: AddToShelfInput, now: Date = new Date()): Promise<void> {
  const ownedNumbers = Array.from({ length: input.ownedUpTo }, (_, i) => i + 1);

  await db.transaction('rw', db.shelf, db.ownership, async () => {
    const existing = await db.shelf.get(input.seriesId);
    await db.shelf.put({
      seriesId: input.seriesId,
      title: input.title,
      author: input.author,
      addedAt: existing?.addedAt ?? now.toISOString(),
    });
    await db.ownership.put({ seriesId: input.seriesId, ownedNumbers });
  });
}
