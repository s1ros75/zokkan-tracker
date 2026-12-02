import { type ReleaseDate, releaseDateSortKey } from './releaseDate';

/** 判定に必要な、巻の最小限の情報 */
export type VolumeLike = {
  volumeNumber: number | null;
  isSpecialEdition: boolean;
  releaseDate: ReleaseDate;
};

/** ホームでの次の巻の分類 */
export type NextVolumeStatus =
  | 'RELEASED_NOT_OWNED' // 発売済みで、まだ持っていない
  | 'WITHIN_30_DAYS' // 30日以内に発売
  | 'LATER' // それ以降に発売
  | 'UNKNOWN'; // 次の巻の情報がない、または発売日が未定

/**
 * 次の巻を探す。持っている最大の巻数より大きい巻のうち、いちばん小さいもの。
 * 同じ巻数に通常版と特装版があれば、通常版を返す。
 */
export function findNextVolume<T extends VolumeLike>(volumes: readonly T[], ownedNumbers: readonly number[]): T | null {
  const maxOwned = ownedNumbers.length > 0 ? Math.max(...ownedNumbers) : 0;
  const candidates = volumes.filter(
    (v): v is T & { volumeNumber: number } => v.volumeNumber !== null && v.volumeNumber > maxOwned,
  );
  if (candidates.length === 0) return null;

  const nextNumber = Math.min(...candidates.map((v) => v.volumeNumber));
  const sameNumber = candidates.filter((v) => v.volumeNumber === nextNumber);
  return sameNumber.find((v) => !v.isSpecialEdition) ?? sameNumber[0];
}

/** 抜けている巻。1巻から、持っている最大の巻数までで、持っていない巻 */
export function findMissingVolumes(ownedNumbers: readonly number[]): number[] {
  if (ownedNumbers.length === 0) return [];
  const owned = new Set(ownedNumbers);
  const maxOwned = Math.max(...ownedNumbers);
  return Array.from({ length: maxOwned }, (_, i) => i + 1).filter((n) => !owned.has(n));
}

const DAY_MS = 24 * 60 * 60 * 1000;

function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / DAY_MS);
}

/**
 * 次の巻をホームのどこに出すかを決める。
 * 月までしか決まっていない発売日は、その月の末日として比べる。
 *
 * @param today 今日の日付（YYYY-MM-DD）。テストしやすいように外から渡す
 */
export function classifyNextVolume(next: VolumeLike | null, today: string): NextVolumeStatus {
  if (!next) return 'UNKNOWN';
  const key = releaseDateSortKey(next.releaseDate);
  if (key === null) return 'UNKNOWN';

  const days = daysBetween(today, key);
  if (days <= 0) return 'RELEASED_NOT_OWNED';
  if (days <= 30) return 'WITHIN_30_DAYS';
  return 'LATER';
}
