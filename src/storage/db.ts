import Dexie, { type EntityTable } from 'dexie';

/** 本棚に登録したシリーズ。シリーズ名と著者は、オフラインでも本棚の一覧を出せるように控えておく */
export type ShelfEntry = {
  seriesId: string;
  title: string;
  author: string | null;
  /** 登録した日時（ISO 形式） */
  addedAt: string;
};

/** シリーズごとの、持っている巻数 */
export type Ownership = {
  seriesId: string;
  ownedNumbers: number[];
};

/**
 * ブラウザ（IndexedDB）に置くデータベース。
 * アカウントを作らずに使えるように、本棚と所持状況はサーバーに送らずブラウザの中だけに保存する。
 */
export class ZokkanDatabase extends Dexie {
  shelf!: EntityTable<ShelfEntry, 'seriesId'>;
  ownership!: EntityTable<Ownership, 'seriesId'>;

  constructor(name = 'zokkan-tracker') {
    super(name);
    this.version(1).stores({
      shelf: 'seriesId, addedAt',
      ownership: 'seriesId',
    });
  }
}
