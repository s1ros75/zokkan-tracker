import type { ZokkanDatabase } from './db';

export type AddToShelfInput = {
  seriesId: string;
  title: string;
  author: string | null;
  /** 何巻まで持っているか。0 なら1冊も持っていない */
  ownedUpTo: number;
};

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
