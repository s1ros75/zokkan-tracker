import { fromGraphQLReleaseDate, todayInJapan } from './releaseDate';

describe('fromGraphQLReleaseDate', () => {
  it.each([
    [{ precision: 'DAY', year: 2026, month: 12, day: 4 }, { precision: 'DAY', year: 2026, month: 12, day: 4 }],
    [{ precision: 'MONTH', year: 2026, month: 7, day: null }, { precision: 'MONTH', year: 2026, month: 7 }],
    [{ precision: 'YEAR', year: 2026, month: null, day: null }, { precision: 'YEAR', year: 2026 }],
    [{ precision: 'UNKNOWN', year: null, month: null, day: null }, { precision: 'UNKNOWN' }],
    // 精度と値が食い違っていたら未定として扱う
    [{ precision: 'DAY', year: 2026, month: null, day: null }, { precision: 'UNKNOWN' }],
  ] as const)('%j → %j', (input, expected) => {
    expect(fromGraphQLReleaseDate(input)).toEqual(expected);
  });
});

describe('todayInJapan', () => {
  it('日本時間の日付を返す（UTC ではまだ前日の時刻でも）', () => {
    expect(todayInJapan(new Date('2026-12-01T15:30:00Z'))).toBe('2026-12-02');
  });
});
