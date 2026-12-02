import { formatReleaseDate, parseReleaseDate, releaseDateSortKey } from './releaseDate';

// テストケースは 2026-12-02 の NDLサーチ検証で実際に返ってきた書き方から作っている

describe('parseReleaseDate', () => {
  it('近刊データの "2026-12-04" は日まで', () => {
    expect(parseReleaseDate('2026-12-04')).toEqual({ precision: 'DAY', year: 2026, month: 12, day: 4 });
  });

  it('刊行済みの "2026.7" は月まで', () => {
    expect(parseReleaseDate('2026.7')).toEqual({ precision: 'MONTH', year: 2026, month: 7 });
  });

  it('全角の "２０１２．１２．１５" も読める', () => {
    expect(parseReleaseDate('２０１２．１２．１５')).toEqual({ precision: 'DAY', year: 2012, month: 12, day: 15 });
  });

  it('全角の "２０１２．１２" は月まで', () => {
    expect(parseReleaseDate('２０１２．１２')).toEqual({ precision: 'MONTH', year: 2012, month: 12 });
  });

  it('"2026" は年だけ', () => {
    expect(parseReleaseDate('2026')).toEqual({ precision: 'YEAR', year: 2026 });
  });

  it.each([[''], [null], [undefined], ['近日発売'], ['2026.13'], ['2026-02-30']])('%p は未定として扱う', (raw) => {
    expect(parseReleaseDate(raw)).toEqual({ precision: 'UNKNOWN' });
  });
});

describe('releaseDateSortKey', () => {
  it('日まで決まっていればその日', () => {
    expect(releaseDateSortKey(parseReleaseDate('2026-12-04'))).toBe('2026-12-04');
  });

  it('月までならその月の末日（うるう年も考える）', () => {
    expect(releaseDateSortKey(parseReleaseDate('2028.2'))).toBe('2028-02-29');
    expect(releaseDateSortKey(parseReleaseDate('2027.3'))).toBe('2027-03-31');
  });

  it('年だけなら年末', () => {
    expect(releaseDateSortKey(parseReleaseDate('2026'))).toBe('2026-12-31');
  });

  it('未定は null', () => {
    expect(releaseDateSortKey({ precision: 'UNKNOWN' })).toBeNull();
  });
});

describe('formatReleaseDate', () => {
  it.each([
    ['2026-12-04', '2026年12月4日'],
    ['2027.3', '2027年3月'],
    ['2026', '2026年'],
    ['', '未定'],
  ])('%s は「%s」と表示する', (raw, expected) => {
    expect(formatReleaseDate(parseReleaseDate(raw))).toBe(expected);
  });
});
