import {
  type BookRecord,
  groupIntoSeries,
  isComic,
  isJapaneseEdition,
  normalizeAuthor,
  normalizeIsbn,
  searchTitleFor,
  seriesKey,
} from './series';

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

  it('副題の区切り（" : " と「～」）の違いは同じシリーズとみなす', () => {
    expect(seriesKey('薬屋のひとりごと : 猫猫の後宮謎解き手帳', '日向夏')).toBe(
      seriesKey('薬屋のひとりごと～猫猫の後宮謎解き手帳～', '日向夏'),
    );
  });

  it('かっこ書きの読み方（全角・半角）は無視して同じシリーズとみなす', () => {
    const key = seriesKey('玄人のひとりごと : 南倍南勝負録', '中島徹');
    expect(seriesKey('玄人(プロ)のひとりごと : 南倍南勝負録', '中島徹')).toBe(key);
    expect(seriesKey('玄人（プロ）のひとりごと : 南倍南勝負録', '中島徹')).toBe(key);
  });

  it('著者が違えば別のシリーズ', () => {
    expect(seriesKey('薬屋のひとりごと', '日向夏')).not.toBe(seriesKey('薬屋のひとりごと', 'ねこクラゲ'));
  });
});

describe('isComic', () => {
  // 2026-12-02 の NDLサーチ検証で見つかった分類とレーベル
  it.each([
    [{ subjects: ['NDLC:Y84', 'NDC10:726.1'] }],
    [{ subjects: ['NDC10:726.1', 'NDC9:726.1'] }],
    [{ labels: ['サンデーGXコミックス'] }],
    [{ labels: ['ﾋﾞｯｸﾞｶﾞﾝｶﾞﾝｺﾐｯｸｽ'] }],
    [{ labels: ['SEｺﾐｯｸｽﾌﾟﾚﾐｱﾑ'] }],
  ])('%j は漫画', (record) => {
    expect(isComic(record)).toBe(true);
  });

  it.each([
    [{ subjects: ['NDLC:KH971', 'NDC10:913.6'], labels: ['ヒーロー文庫'] }], // 小説
    [{ subjects: ['NDC10:726.101', 'NDLC:Y94'], labels: ['SHUEISHA MOOK'] }], // ムック
    [{ subjects: ['NDLC:Y89', 'NDC10:726.5'] }], // 画集
    [{}], // 分類もレーベルもない近刊の小説
    // 漫画のレーベルから出ている小説。分類があれば分類を優先する
    [{ subjects: ['NDLC:KH971', 'NDC10:913.6'], labels: ['少年サンデーコミックススペシャル'] }],
  ])('%j は漫画ではない', (record) => {
    expect(isComic(record)).toBe(false);
  });
});

describe('isJapaneseEdition', () => {
  // 2026-12-02 の NDLサーチ検証で見つかった出版国（SPY×FAMILY の日本語版・アメリカ版・フランス版など）
  it.each([[['JP']], [['JA']], [['jp ']], [[]], [undefined]])('出版国 %j は日本の版', (publicationPlaces) => {
    expect(isJapaneseEdition({ publicationPlaces })).toBe(true);
  });

  it.each([[['US']], [['FR']], [['CH']]])('出版国 %j は翻訳版', (publicationPlaces) => {
    expect(isJapaneseEdition({ publicationPlaces })).toBe(false);
  });
});

describe('searchTitleFor', () => {
  it.each([
    ['薬屋のひとりごと : 猫猫の後宮謎解き手帳', '薬屋のひとりごと'],
    ['薬屋のひとりごと～猫猫の後宮謎解き手帳～', '薬屋のひとりごと'],
    ['薬屋のひとりごと外伝 小蘭回想録', '薬屋のひとりごと外伝 小蘭回想録'],
    ['ONE PIECE', 'ONE PIECE'],
    ['玄人(プロ)のひとりごと : 南倍南勝負録', '玄人のひとりごと'],
  ])('"%s" は "%s" で検索する', (title, expected) => {
    expect(searchTitleFor(title)).toBe(expected);
  });
});

const record = (overrides: Partial<BookRecord>): BookRecord => ({
  title: 'ONE PIECE',
  creators: ['尾田, 栄一郎, 1975-'],
  publisher: '集英社',
  subjects: ['NDLC:Y84', 'NDC10:726.1'],
  labels: ['ジャンプコミックス'],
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
      record({ title: 'ONE PIECE学園', creators: ['小路, 壮平'], volumeField: '11', isbn: '978-4-08-885096-2' }),
      record({ volumeField: '巻114', isbn: '978-4-08-885019-1' }),
      record({ volumeField: '巻115', isbn: '978-4-08-885130-3' }),
    ]);
    expect(series.map((s) => s.title)).toEqual(['ONE PIECE', 'ONE PIECE学園']);
  });

  it('漫画以外（小説・ムック）は使わない', () => {
    const series = groupIntoSeries([
      record({
        title: '薬屋のひとりごと',
        creators: ['日向, 夏'],
        volumeField: '16',
        isbn: '978-4-07-111111-1',
        subjects: ['NDLC:KH971', 'NDC10:913.6'],
        labels: ['ヒーロー文庫'],
      }),
      record({
        title: 'ONE PIECE magazine',
        creators: [],
        volumeField: 'Vol.10',
        isbn: '978-4-08-102406-3',
        subjects: ['NDC10:726.101', 'NDLC:Y94'],
        labels: ['SHUEISHA MOOK'],
      }),
    ]);
    expect(series).toEqual([]);
  });

  it('翻訳版（日本以外で出た版）は使わない', () => {
    const series = groupIntoSeries([
      record({ title: 'SPY×FAMILY', creators: ['遠藤, 達哉'], volumeField: '18', isbn: '978-4-08-885268-3', publicationPlaces: ['JP'] }),
      record({ title: 'Spy x family.', creators: ['遠藤, 達哉'], volumeField: '11', isbn: '978-1-9747-4000-1', publicationPlaces: ['US'] }),
      record({ title: 'Spy x family.', creators: ['遠藤, 達哉'], volumeField: '10', isbn: '979-1-0000-0000-1', publicationPlaces: ['FR'] }),
    ]);
    expect(series.map((s) => s.title)).toEqual(['SPY×FAMILY']);
  });

  it('かっこ書きの読み方の有無で分かれず、シリーズ名は読み方のない書き方にする', () => {
    const series = groupIntoSeries([
      record({ title: '玄人(プロ)のひとりごと : 南倍南勝負録', creators: ['中島, 徹'], volumeField: '1', isbn: '9784091800011' }),
      record({ title: '玄人のひとりごと : 南倍南勝負録', creators: ['中島, 徹'], volumeField: '2', isbn: '9784091800028' }),
    ]);
    expect(series).toHaveLength(1);
    expect(series[0].title).toBe('玄人のひとりごと : 南倍南勝負録');
    expect(series[0].volumes.map((v) => v.number)).toEqual([1, 2]);
  });

  it('副題の書き方が違う近刊も同じシリーズに入れ、シリーズ名は NDL本体の書き方にする', () => {
    const series = groupIntoSeries([
      record({
        title: '薬屋のひとりごと～猫猫の後宮謎解き手帳～ 23 ポストカード',
        creators: ['日向 夏'],
        isbn: '9784099432492',
        labels: ['サンデーGXコミックス'],
        subjects: [],
      }),
      record({
        title: '薬屋のひとりごと : 猫猫の後宮謎解き手帳',
        creators: ['日向, 夏'],
        volumeField: '22',
        isbn: '978-4-09-943241-6',
      }),
    ]);
    expect(series).toHaveLength(1);
    expect(series[0].title).toBe('薬屋のひとりごと : 猫猫の後宮謎解き手帳');
    expect(series[0].volumes.map((v) => v.number)).toEqual([22, 23]);
  });
});
