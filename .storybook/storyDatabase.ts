import Dexie from 'dexie';

import { ZokkanDatabase } from '../src/storage/db';

/**
 * ストーリーごとのブラウザのデータベース。
 * 本物の IndexedDB を使うので、ストーリー同士で本棚のデータが混ざらないように、ストーリーごとに名前を分けて毎回空にする。
 */
const databases = new Map<string, ZokkanDatabase>();

const nameFor = (storyId: string) => `storybook-${storyId}`;

/** ストーリーを表示する前に、そのストーリーのデータベースを空の状態で作り直す */
export async function resetStoryDatabase(storyId: string): Promise<ZokkanDatabase> {
  databases.get(storyId)?.close();
  await Dexie.delete(nameFor(storyId));
  const database = new ZokkanDatabase(nameFor(storyId));
  databases.set(storyId, database);
  return database;
}

/** ストーリーのデータベース。ストーリーの beforeEach で初期データを入れるときにも使う */
export function storyDatabase(storyId: string): ZokkanDatabase {
  const database = databases.get(storyId);
  if (!database) throw new Error(`ストーリー ${storyId} のデータベースがまだ作られていません`);
  return database;
}
