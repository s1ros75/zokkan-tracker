import { parseReleaseDate } from './releaseDate';
import { classifyNextVolume, findMissingVolumes, findNextVolume, type VolumeLike } from './shelf';

const vol = (volumeNumber: number | null, releaseDate = '', isSpecialEdition = false): VolumeLike => ({
  volumeNumber,
  isSpecialEdition,
  releaseDate: parseReleaseDate(releaseDate),
});

describe('findNextVolume', () => {
  const volumes = [vol(1, '2020.8'), vol(2, '2020.10'), vol(3, '2020.12'), vol(4, '2021.3')];

  it('持っている最大の巻数の次の巻を返す', () => {
    expect(findNextVolume(volumes, [1, 2])).toEqual(volumes[2]);
  });

  it('途中が抜けていても、最大の巻数の次を返す', () => {
    expect(findNextVolume(volumes, [1, 3])).toEqual(volumes[3]);
  });

  it('1冊も持っていなければ1巻を返す', () => {
    expect(findNextVolume(volumes, [])).toEqual(volumes[0]);
  });

  it('全巻持っていれば null', () => {
    expect(findNextVolume(volumes, [1, 2, 3, 4])).toBeNull();
  });

  it('同じ巻数に通常版と特装版があれば通常版を返す', () => {
    const special = vol(5, '2026-12-04', true);
    const regular = vol(5, '2026-12-04', false);
    expect(findNextVolume([...volumes, special, regular], [1, 2, 3, 4])).toBe(regular);
  });

  it('特装版しかなければ特装版を返す', () => {
    const special = vol(5, '2026-12-04', true);
    expect(findNextVolume([...volumes, special], [1, 2, 3, 4])).toBe(special);
  });

  it('巻数のない本は次の巻にしない', () => {
    expect(findNextVolume([...volumes, vol(null, '2026-12-22')], [1, 2, 3, 4])).toBeNull();
  });
});

describe('findMissingVolumes', () => {
  it('1巻から最大の巻数までで持っていない巻を返す', () => {
    expect(findMissingVolumes([1, 2, 5, 7])).toEqual([3, 4, 6]);
  });

  it('抜けがなければ空', () => {
    expect(findMissingVolumes([1, 2, 3])).toEqual([]);
  });

  it('1冊も持っていなければ空', () => {
    expect(findMissingVolumes([])).toEqual([]);
  });
});

describe('classifyNextVolume', () => {
  const today = '2026-12-02';

  it('発売日が今日以前なら「発売済み・未購入」', () => {
    expect(classifyNextVolume(vol(116, '2026-12-02'), today)).toBe('RELEASED_NOT_OWNED');
    expect(classifyNextVolume(vol(17, '2026.7'), today)).toBe('RELEASED_NOT_OWNED');
  });

  it('30日以内なら「30日以内に発売」', () => {
    expect(classifyNextVolume(vol(116, '2026-12-04'), today)).toBe('WITHIN_30_DAYS');
    expect(classifyNextVolume(vol(1, '2027-01-01'), today)).toBe('WITHIN_30_DAYS');
  });

  it('月までの発売日は月末として比べる（12月なら12月31日で30日以内）', () => {
    expect(classifyNextVolume(vol(1, '2026.12'), today)).toBe('WITHIN_30_DAYS');
  });

  it('31日以上先なら「それ以降」', () => {
    expect(classifyNextVolume(vol(1, '2027-01-02'), today)).toBe('LATER');
    expect(classifyNextVolume(vol(1, '2027.3'), today)).toBe('LATER');
  });

  it('次の巻がない、または発売日が未定なら「未定」', () => {
    expect(classifyNextVolume(null, today)).toBe('UNKNOWN');
    expect(classifyNextVolume(vol(5, ''), today)).toBe('UNKNOWN');
  });
});
