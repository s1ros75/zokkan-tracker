import { z } from 'zod';

import type { ZokkanDatabase } from './db';

/** バックアップファイルの形式の版。形式を変えたら上げて、古い版の読み込み方を parseBackup に足す */
export const BACKUP_VERSION = 1;

/** 読み込むファイルの大きさの上限（バイト）。本棚1000シリーズでも数百KBなので、十分に大きい */
export const MAX_BACKUP_BYTES = 5 * 1024 * 1024;

const seriesSchema = z.object({
  seriesId: z.string().min(1).max(2000),
  title: z.string().min(1).max(500),
  author: z.string().max(500).nullable(),
  addedAt: z.iso.datetime(),
  ownedNumbers: z.array(z.int().min(1).max(10000)).max(10000),
});

const backupSchema = z.object({
  app: z.literal('zokkan-tracker'),
  version: z.literal(BACKUP_VERSION),
  exportedAt: z.iso.datetime(),
  series: z.array(seriesSchema).max(10000),
});

export type BackupSeries = z.infer<typeof seriesSchema>;
export type BackupFile = z.infer<typeof backupSchema>;

export type ParseBackupResult = { ok: true; backup: BackupFile } | { ok: false; message: string };

/** 本棚と持っている巻を、バックアップファイルの形にまとめる（登録した順） */
export async function createBackup(db: ZokkanDatabase, now: Date = new Date()): Promise<BackupFile> {
  return db.transaction('r', db.shelf, db.ownership, async () => {
    const entries = await db.shelf.orderBy('addedAt').toArray();
    const ownerships = await db.ownership.bulkGet(entries.map((e) => e.seriesId));
    return {
      app: 'zokkan-tracker',
      version: BACKUP_VERSION,
      exportedAt: now.toISOString(),
      series: entries.map((entry, i) => ({
        seriesId: entry.seriesId,
        title: entry.title,
        author: entry.author,
        addedAt: entry.addedAt,
        ownedNumbers: ownerships[i]?.ownedNumbers ?? [],
      })),
    };
  });
}

/**
 * ファイルの中身を読み、バックアップとして正しいかを確かめる。
 * 利用者が選んだファイルなので、別のファイルや壊れたファイルでも例外にせず、理由を返す。
 */
export function parseBackup(text: string): ParseBackupResult {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return { ok: false, message: 'バックアップのファイルではありません（JSON として読めませんでした）。' };
  }

  if (typeof data !== 'object' || data === null || (data as { app?: unknown }).app !== 'zokkan-tracker') {
    return { ok: false, message: '続刊トラッカーのバックアップのファイルではありません。' };
  }
  const version = (data as { version?: unknown }).version;
  if (typeof version === 'number' && version > BACKUP_VERSION) {
    return {
      ok: false,
      message: '新しい形式のバックアップです。ページを再読み込みして、アプリを最新にしてから読み込んでください。',
    };
  }

  const result = backupSchema.safeParse(data);
  if (!result.success) {
    return { ok: false, message: 'バックアップのファイルが壊れているため、読み込めませんでした。' };
  }
  return { ok: true, backup: result.data };
}

/**
 * バックアップを本棚に取り込む。
 * ファイルにあるシリーズは、持っている巻をファイルの内容で置き換える（登録日は早い方を残す）。
 * ファイルにないシリーズはそのまま残す（別の端末で追加したシリーズを消さないため）。
 *
 * @returns 新しく本棚に入ったシリーズと、上書きしたシリーズの数
 */
export async function restoreBackup(
  db: ZokkanDatabase,
  backup: BackupFile,
): Promise<{ added: number; updated: number }> {
  return db.transaction('rw', db.shelf, db.ownership, async () => {
    const existing = await db.shelf.bulkGet(backup.series.map((s) => s.seriesId));
    let added = 0;
    for (const [i, series] of backup.series.entries()) {
      const current = existing[i];
      if (!current) added += 1;
      await db.shelf.put({
        seriesId: series.seriesId,
        title: series.title,
        author: series.author,
        addedAt: current && current.addedAt < series.addedAt ? current.addedAt : series.addedAt,
      });
      await db.ownership.put({
        seriesId: series.seriesId,
        ownedNumbers: [...new Set(series.ownedNumbers)].sort((a, b) => a - b),
      });
    }
    return { added, updated: backup.series.length - added };
  });
}

/** ダウンロードするときのファイル名。例: zokkan-tracker-backup-2026-12-03.json */
export function backupFileName(today: string): string {
  return `zokkan-tracker-backup-${today}.json`;
}
