import type { PillTone } from '@/components/ui/Pill';
import { type ReleaseDate, formatReleaseDate } from '@/domain/releaseDate';
import { classifyNextVolume, findMissingVolumes, findNextVolume } from '@/domain/shelf';

export type BadgeTone = PillTone;

export type ShelfItemSummary = {
  /** 持っている巻の説明。例: "14巻まで持っています（抜け: 3巻）" */
  owned: string;
  /** 次の巻の説明。最新巻の情報がまだないときは null */
  next: { text: string; badge?: { label: string; tone: BadgeTone } } | null;
};

export type SummaryVolume = { number: number; isSpecialEdition: boolean; releaseDate: ReleaseDate };

function describeOwned(ownedNumbers: readonly number[]): string {
  if (ownedNumbers.length === 0) return 'まだ1冊も持っていません';
  const max = Math.max(...ownedNumbers);
  const missing = findMissingVolumes(ownedNumbers);
  const missingText = missing.length > 0 ? `（抜け: ${missing.map((n) => `${n}巻`).join('・')}）` : '';
  return `${max}巻まで持っています${missingText}`;
}

/**
 * 本棚の1件の表示内容を決める。
 *
 * @param volumes BFF から取ったシリーズの巻。まだ取れていなければ undefined
 * @param today 今日（YYYY-MM-DD）
 */
export function summarizeShelfItem(
  ownedNumbers: readonly number[],
  volumes: readonly SummaryVolume[] | undefined,
  today: string,
): ShelfItemSummary {
  const owned = describeOwned(ownedNumbers);
  if (!volumes) return { owned, next: null };

  const next = findNextVolume(
    volumes.map((v) => ({ ...v, volumeNumber: v.number })),
    ownedNumbers,
  );
  if (!next) {
    return {
      owned,
      next: { text: '分かっている最新巻まで持っています', badge: { label: '最新巻まで', tone: 'success' } },
    };
  }

  const label = `${next.number}巻`;
  const date = formatReleaseDate(next.releaseDate);
  switch (classifyNextVolume(next, today)) {
    case 'RELEASED_NOT_OWNED':
      return { owned, next: { text: `${label}が発売済みです（${date}）`, badge: { label: '未購入', tone: 'warning' } } };
    case 'WITHIN_30_DAYS':
      return { owned, next: { text: `${label}は${date}発売`, badge: { label: 'まもなく発売', tone: 'info' } } };
    case 'LATER':
      return { owned, next: { text: `${label}は${date}発売予定` } };
    case 'UNKNOWN':
      return { owned, next: { text: `${label}の発売日は未定です`, badge: { label: '未定', tone: 'neutral' } } };
  }
}
