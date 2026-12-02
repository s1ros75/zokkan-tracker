import { parseReleaseDate } from '@/domain/releaseDate';

import { type UpcomingInput, type UpcomingVolume, groupUpcoming } from './groupUpcoming';

const today = '2026-12-02';
const vol = (number: number, issued: string, isSpecialEdition = false): UpcomingVolume => ({
  number,
  isSpecialEdition,
  releaseDate: parseReleaseDate(issued),
});
const upTo = (n: number) => Array.from({ length: n }, (_, i) => i + 1);

const series = (seriesId: string, title: string, owned: number, volumes?: UpcomingVolume[]): UpcomingInput => ({
  seriesId,
  title,
  ownedNumbers: upTo(owned),
  volumes,
});

describe('groupUpcoming', () => {
  it('次の巻を区分に分ける', () => {
    const groups = groupUpcoming(
      [
        series('frieren', '葬送のフリーレン', 14, [vol(14, '2025.3'), vol(15, '2025.12')]),
        series('one-piece', 'ONE PIECE', 115, [vol(115, '2026.7'), vol(116, '2026-12-04')]),
        series('later', '先の作品', 3, [vol(3, '2026.6'), vol(4, '2027.3')]),
        series('unknown', '未定の作品', 3, [vol(3, '2026.6'), vol(4, '')]),
      ],
      today,
    );
    expect(groups.RELEASED_NOT_OWNED.map((i) => [i.title, i.volumeNumber])).toEqual([['葬送のフリーレン', 15]]);
    expect(groups.WITHIN_30_DAYS.map((i) => [i.title, i.volumeNumber])).toEqual([['ONE PIECE', 116]]);
    expect(groups.LATER.map((i) => [i.title, i.volumeNumber])).toEqual([['先の作品', 4]]);
    expect(groups.UNKNOWN.map((i) => [i.title, i.volumeNumber])).toEqual([['未定の作品', 4]]);
  });

  it('最新巻まで持っているシリーズと、巻の情報が取れなかったシリーズは出さない', () => {
    const groups = groupUpcoming(
      [series('frieren', '葬送のフリーレン', 15, [vol(15, '2025.12')]), series('error', '取れなかった作品', 1)],
      today,
    );
    expect(Object.values(groups).flat()).toEqual([]);
  });

  it('発売日の近い順に並べ、同じ日ならタイトル順', () => {
    const groups = groupUpcoming(
      [
        series('c', 'ささ', 1, [vol(2, '2026-12-20')]),
        series('b', 'かか', 1, [vol(2, '2026-12-09')]),
        series('a', 'ああ', 1, [vol(2, '2026-12-20')]),
      ],
      today,
    );
    expect(groups.WITHIN_30_DAYS.map((i) => i.title)).toEqual(['かか', 'ああ', 'ささ']);
  });

  it('次の巻が特装版しかなければ、特装版として出す', () => {
    const groups = groupUpcoming([series('maomao', '猫猫', 22, [vol(22, '2026.6'), vol(23, '2026-12-14', true)])], today);
    expect(groups.WITHIN_30_DAYS[0]).toMatchObject({ volumeNumber: 23, isSpecialEdition: true });
  });
});
