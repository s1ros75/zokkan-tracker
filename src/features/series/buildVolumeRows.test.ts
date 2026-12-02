import { parseReleaseDate } from '@/domain/releaseDate';

import { type DetailVolume, buildVolumeRows } from './buildVolumeRows';

const today = '2026-12-02';
const vol = (number: number, issued: string, isSpecialEdition = false): DetailVolume => ({
  number,
  isSpecialEdition,
  releaseDate: parseReleaseDate(issued),
});

describe('buildVolumeRows', () => {
  it('新しい巻を上にして、1巻から最新巻まで並べる', () => {
    const rows = buildVolumeRows([vol(2, '2026.1'), vol(3, '2026.6')], [1], today);
    expect(rows.map((r) => r.number)).toEqual([3, 2, 1]);
  });

  it('書誌データにない巻は、発売日なしで並べる', () => {
    const [, , first] = buildVolumeRows([vol(2, '2026.1'), vol(3, '2026.6')], [], today);
    expect(first).toEqual({ number: 1, releaseDate: null, hasSpecialEdition: false, isUpcoming: false, owned: false });
  });

  it('持っている巻が書誌データより先まであれば、そこまで並べる', () => {
    expect(buildVolumeRows([vol(1, '2026.1')], [1, 2, 3], today).map((r) => r.number)).toEqual([3, 2, 1]);
  });

  it('持っている巻に印を付ける', () => {
    const rows = buildVolumeRows([vol(1, '2026.1'), vol(2, '2026.2'), vol(3, '2026.3')], [1, 3], today);
    expect(rows.map((r) => [r.number, r.owned])).toEqual([
      [3, true],
      [2, false],
      [1, true],
    ]);
  });

  it('同じ巻に特装版があれば、通常版の発売日を使い、特装版ありとする', () => {
    const [row] = buildVolumeRows([vol(2, '2026-12-09', true), vol(2, '2026-12-09')], [], today);
    expect(row).toMatchObject({ number: 2, hasSpecialEdition: true, isUpcoming: true });
  });

  it('特装版しかなければ、その発売日を使う', () => {
    const [row] = buildVolumeRows([vol(23, '2026-12-14', true)], [], today);
    expect(row.releaseDate).toEqual({ precision: 'DAY', year: 2026, month: 12, day: 14 });
  });

  it('今日発売の巻は「これから」ではない', () => {
    const [row] = buildVolumeRows([vol(1, '2026-12-02')], [], today);
    expect(row.isUpcoming).toBe(false);
  });

  it('巻も持っている巻もなければ空', () => {
    expect(buildVolumeRows([], [], today)).toEqual([]);
  });
});
