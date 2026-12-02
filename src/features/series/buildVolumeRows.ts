import { type ReleaseDate, releaseDateSortKey } from '@/domain/releaseDate';

export type DetailVolume = { number: number; isSpecialEdition: boolean; releaseDate: ReleaseDate };

export type VolumeRow = {
  number: number;
  /** 通常版の発売日（なければ特装版のもの）。書誌データにない巻は null */
  releaseDate: ReleaseDate | null;
  /** 特装版もあるか */
  hasSpecialEdition: boolean;
  /** 今日より後に発売される巻か */
  isUpcoming: boolean;
  owned: boolean;
};

/**
 * シリーズ詳細の巻の一覧を作る。新しい巻を上に並べる。
 *
 * 1巻から「分かっている最新巻」と「持っている最大の巻」の大きい方までをすべて並べる。
 * 書誌データは古い巻が欠けていることがある（ONE PIECE は 67巻以降しか取れない）が、持っているかどうかは付け外しできるようにするため。
 */
export function buildVolumeRows(
  volumes: readonly DetailVolume[],
  ownedNumbers: readonly number[],
  today: string,
): VolumeRow[] {
  const owned = new Set(ownedNumbers);
  const max = Math.max(0, ...volumes.map((v) => v.number), ...ownedNumbers);

  return Array.from({ length: max }, (_, i) => max - i).map((number) => {
    const editions = volumes.filter((v) => v.number === number);
    const primary = editions.find((v) => !v.isSpecialEdition) ?? editions[0];
    const key = primary ? releaseDateSortKey(primary.releaseDate) : null;
    return {
      number,
      releaseDate: primary?.releaseDate ?? null,
      hasSpecialEdition: editions.some((v) => v.isSpecialEdition),
      isUpcoming: key !== null && key > today,
      owned: owned.has(number),
    };
  });
}
