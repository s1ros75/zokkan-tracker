import { parseVolume, parseVolumeField } from './volume';

// テストケースは 2026-12-02 の NDLサーチ検証で実際に返ってきた書き方から作っている

describe('parseVolumeField（巻数の欄）', () => {
  it.each([
    ['VOL.10', 10],
    ['Vol. 10', 10],
    ['VOL.1', 1],
    ['巻114', 114],
    ['17', 17],
    ['第3巻', 3],
    ['１２', 12],
  ])('"%s" は %i 巻', (field, expected) => {
    expect(parseVolumeField(field)).toBe(expected);
  });

  it.each([['下'], ['上'], ['巻千“Ｚ”'], ['巻壱萬八拾九'], ['最後の事件'], ['Season 3 1']])(
    '"%s" は巻数として読めない',
    (field) => {
      expect(parseVolumeField(field)).toBeNull();
    },
  );
});

describe('parseVolume（タイトルと巻数の欄）', () => {
  it('巻数の欄があればそれを使う', () => {
    expect(parseVolume('葬送のフリーレン', 'VOL.10')).toEqual({
      seriesTitle: '葬送のフリーレン',
      volumeNumber: 10,
      isSpecialEdition: false,
    });
  });

  it('近刊データはタイトル末尾の数字を巻数にする', () => {
    expect(parseVolume('ONE PIECE 116')).toEqual({
      seriesTitle: 'ONE PIECE',
      volumeNumber: 116,
      isSpecialEdition: false,
    });
  });

  it('全角のタイトルも読める', () => {
    expect(parseVolume('ＯＮＥ　ＰＩＥＣＥ　１１６')).toMatchObject({ seriesTitle: 'ONE PIECE', volumeNumber: 116 });
  });

  it('括弧付きの巻数を読む', () => {
    expect(parseVolume('薬屋のひとりごと外伝 小蘭回想録（2）')).toEqual({
      seriesTitle: '薬屋のひとりごと外伝 小蘭回想録',
      volumeNumber: 2,
      isSpecialEdition: false,
    });
  });

  it('「特装版」などが付いていれば別の版とみなす', () => {
    expect(parseVolume('薬屋のひとりごと外伝 小蘭回想録（2）特装版　小冊子付き')).toEqual({
      seriesTitle: '薬屋のひとりごと外伝 小蘭回想録',
      volumeNumber: 2,
      isSpecialEdition: true,
    });
  });

  it('巻数のあとに文字が続けば別の版とみなす', () => {
    expect(parseVolume('薬屋のひとりごと～猫猫の後宮謎解き手帳～ 23 ポストカード')).toEqual({
      seriesTitle: '薬屋のひとりごと～猫猫の後宮謎解き手帳～',
      volumeNumber: 23,
      isSpecialEdition: true,
    });
  });

  it('「12巻」の「巻」は版の説明として扱わない', () => {
    expect(parseVolume('鬼滅の刃 23巻')).toMatchObject({ volumeNumber: 23, isSpecialEdition: false });
  });

  it('タイトルの途中の数字ではなく、最後の数字を巻数にする', () => {
    expect(parseVolume('3月のライオン 17')).toMatchObject({ seriesTitle: '3月のライオン', volumeNumber: 17 });
  });

  it('タイトルにも巻数があれば、シリーズ名から外す', () => {
    expect(parseVolume('SPY×FAMILY 18', '18')).toMatchObject({ seriesTitle: 'SPY×FAMILY', volumeNumber: 18 });
  });

  it('「上」「下」の巻は巻数なしとして扱う', () => {
    expect(parseVolume('劇場版アニメコミック名探偵コナン ハイウェイの堕天使 下', '下')).toEqual({
      seriesTitle: '劇場版アニメコミック名探偵コナン ハイウェイの堕天使 下',
      volumeNumber: null,
      isSpecialEdition: false,
    });
  });

  it('巻数のない本は巻数なしとして扱う', () => {
    expect(parseVolume('葬送のフリーレン公式ファンブック')).toMatchObject({ volumeNumber: null });
  });
});
