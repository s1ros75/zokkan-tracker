import { type BookRecord, groupIntoSeries, normalizeAuthor, normalizeIsbn, seriesKey } from './series';

describe('normalizeAuthor', () => {
  // 2026-12-02 の NDLサーチ検証で、提供元ごとに見つかった書き方
  it.each([
    ['尾田, 栄一郎, 1975-', '尾田栄一郎'],
    ['尾田 栄一郎', '尾田栄一郎'],
    ['尾田/栄一郎', '尾田栄一郎'],
    ['日向, 夏', '日向夏'],
    ['日向夏', '日向夏'],
    ['八目, 迷, 1994-', '八目迷'],
  ])('"%s" → "%s"', (raw, expected) => {
    expect(normalizeAuthor(raw)).toBe(expected);
  });
});

describe('normalizeIsbn', () => {
  it('ハイフンを取って13桁にする', () => {
    expect(normalizeIsbn('978-4-08-885019-1')).toBe('9784088850191');
  });

  it('10桁は13桁に直す', () => {
    expect(normalizeIsbn('4-08-872509-3')).toBe('9784088725093');
  });

  it('読めなければ null', () => {
    expect(normalizeIsbn('SICL-30072')).toBeNull();
  });
});

describe('seriesKey', () => {
  it('タイトルの空白の有無は同じシリーズとみなす（NDL本体と近刊データで書き方が違う）', () => {
    expect(seriesKey('薬屋のひとりごと外伝小蘭回想録', '日向夏')).toBe(seriesKey('薬屋のひとりごと外伝 小蘭回想録', '日向夏'));
  });
});

const record = (overrides: Partial<BookRecord>): BookRecord => ({
  title: 'ONE PIECE',
  creators: ['尾田, 栄一郎, 1975-'],
  publisher: '集英社',
  ...overrides,
});

describe('groupIntoSeries', () => {
  it('提供元が違っても、同じタイトルと著者ならひとつのシリーズにまとめる', () => {
    const series = groupIntoSeries([
      record({ volumeField: '巻114', isbn: '978-4-08-885019-1', issued: '2026.3' }),
      record({ volumeField: '巻115', isbn: '978-4-08-885130-3', issued: '2026.7' }),
      record({ title: 'ONE PIECE 116', creators: ['尾田 栄一郎'], isbn: '9784088852348', issued: '2026-12-04' }),
    ]);

    expect(series).toHaveLength(1);
    expect(series[0]).toMatchObject({ title: 'ONE PIECE', author: '尾田栄一郎', publisher: '集英社' });
    expect(series[0].volumes.map((v) => v.number)).toEqual([114, 115, 116]);
    expect(series[0].volumes[2].releaseDate).toEqual({ precision: 'DAY', year: 2026, month: 12, day: 4 });
  });

  it('ISBN のない本は使わない', () => {
    const series = groupIntoSeries([record({ volumeField: '巻千' }), record({ volumeField: '10089' })]);
    expect(series).toEqual([]);
  });

  it('同じ ISBN は1冊にまとめ、発売日の精度が高い方を残す', () => {
    const series = groupIntoSeries([
      record({ volumeField: '116', isbn: '978-4-08-885234-8', issued: '2026.12' }),
      record({ title: 'ONE PIECE 116', isbn: '9784088852348', issued: '2026-12-04' }),
    ]);
    expect(series[0].volumes).toHaveLength(1);
    expect(series[0].volumes[0].releaseDate.precision).toBe('DAY');
  });

  it('巻数のない本はシリーズに入れない', () => {
    const series = groupIntoSeries([
      record({ title: '葬送のフリーレン公式ファンブック', creators: ['山田, 鐘人'], isbn: '978-4-09-853106-6' }),
    ]);
    expect(series).toEqual([]);
  });

  it('同じ巻数なら通常版を先に並べる', () => {
    const series = groupIntoSeries([
      record({ title: '小蘭回想録（2）特装版 小冊子付き', creators: ['日向夏'], isbn: '9784301009092' }),
      record({ title: '小蘭回想録（2）', creators: ['日向夏'], isbn: '9784301009085' }),
    ]);
    expect(series[0].volumes.map((v) => v.isSpecialEdition)).toEqual([false, true]);
  });

  it('巻の多いシリーズから順に返す', () => {
    const series = groupIntoSeries([
      record({ title: 'ONE PIECE magazine', creators: [], volumeField: 'Vol.10', isbn: '978-4-08-102406-3' }),
      record({ volumeField: '巻114', isbn: '978-4-08-885019-1' }),
      record({ volumeField: '巻115', isbn: '978-4-08-885130-3' }),
    ]);
    expect(series.map((s) => s.title)).toEqual(['ONE PIECE', 'ONE PIECE magazine']);
  });
});
