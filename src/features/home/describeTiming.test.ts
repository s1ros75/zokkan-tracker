import { parseReleaseDate } from '@/domain/releaseDate';

import { describeTiming } from './describeTiming';

const today = '2026-12-02'; // 水曜日

describe('describeTiming', () => {
  it('今年の日付は年を省き、曜日と「あと何日」を付ける', () => {
    expect(describeTiming(parseReleaseDate('2026-12-04'), today)).toEqual({ date: '12月4日(金)', relative: 'あと2日' });
  });

  it('今日なら「今日発売」', () => {
    expect(describeTiming(parseReleaseDate('2026-12-02'), today)).toEqual({ date: '12月2日(水)', relative: '今日発売' });
  });

  it('過ぎていれば「発売済み」', () => {
    expect(describeTiming(parseReleaseDate('2026-11-30'), today)).toEqual({ date: '11月30日(月)', relative: '発売済み' });
  });

  it('来年以降の日付は年を付ける', () => {
    expect(describeTiming(parseReleaseDate('2027-01-05'), today)).toEqual({
      date: '2027年1月5日(火)',
      relative: 'あと34日',
    });
  });

  it('月までしか分からなければ、過ぎていれば「発売済み」、先なら時期の表示なし', () => {
    expect(describeTiming(parseReleaseDate('2025.12'), today)).toEqual({ date: '2025年12月', relative: '発売済み' });
    expect(describeTiming(parseReleaseDate('2027.3'), today)).toEqual({ date: '2027年3月', relative: null });
  });

  it('未定', () => {
    expect(describeTiming(parseReleaseDate(''), today)).toEqual({ date: '未定', relative: null });
  });
});
