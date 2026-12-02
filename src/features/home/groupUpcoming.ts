import { type ReleaseDate, releaseDateSortKey } from '@/domain/releaseDate';
import { type NextVolumeStatus, classifyNextVolume, findNextVolume } from '@/domain/shelf';

export type UpcomingVolume = { number: number; isSpecialEdition: boolean; releaseDate: ReleaseDate };

export type UpcomingInput = {
  seriesId: string;
  title: string;
  ownedNumbers: readonly number[];
  /** BFF から取った巻。取れなかったシリーズは undefined */
  volumes: readonly UpcomingVolume[] | undefined;
};

export type UpcomingItem = {
  seriesId: string;
  title: string;
  volumeNumber: number;
  releaseDate: ReleaseDate;
  isSpecialEdition: boolean;
};

/** ホームに出す区分（この順に並べる） */
export const UPCOMING_GROUPS: readonly { status: NextVolumeStatus; heading: string }[] = [
  { status: 'RELEASED_NOT_OWNED', heading: '発売済み・未購入' },
  { status: 'WITHIN_30_DAYS', heading: '30日以内に発売' },
  { status: 'LATER', heading: 'それ以降に発売' },
  { status: 'UNKNOWN', heading: '発売日未定' },
];

export type UpcomingGroups = Record<NextVolumeStatus, UpcomingItem[]>;

/**
 * 本棚の各シリーズの次の巻を、ホームの区分に分けて並べる。
 *
 * - 分かっている最新巻まで持っているシリーズは出さない（次の巻の情報がまだない）
 * - 巻の情報が取れなかったシリーズも出さない
 * - 発売日のある区分は発売日の近い順（同じ日ならタイトル順）、未定はタイトル順
 */
export function groupUpcoming(inputs: readonly UpcomingInput[], today: string): UpcomingGroups {
  const groups: UpcomingGroups = { RELEASED_NOT_OWNED: [], WITHIN_30_DAYS: [], LATER: [], UNKNOWN: [] };

  for (const input of inputs) {
    if (!input.volumes) continue;
    const next = findNextVolume(
      input.volumes.map((v) => ({ ...v, volumeNumber: v.number })),
      input.ownedNumbers,
    );
    if (!next) continue;
    groups[classifyNextVolume(next, today)].push({
      seriesId: input.seriesId,
      title: input.title,
      volumeNumber: next.number,
      releaseDate: next.releaseDate,
      isSpecialEdition: next.isSpecialEdition,
    });
  }

  const byDateThenTitle = (a: UpcomingItem, b: UpcomingItem) =>
    (releaseDateSortKey(a.releaseDate) ?? '').localeCompare(releaseDateSortKey(b.releaseDate) ?? '') ||
    a.title.localeCompare(b.title, 'ja');
  for (const items of Object.values(groups)) items.sort(byDateThenTitle);
  return groups;
}
