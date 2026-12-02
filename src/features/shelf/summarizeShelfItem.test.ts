import { parseReleaseDate } from '@/domain/releaseDate';

import { type SummaryVolume, summarizeShelfItem } from './summarizeShelfItem';

const today = '2026-12-02';
const vol = (number: number, issued: string, isSpecialEdition = false): SummaryVolume => ({
  number,
  isSpecialEdition,
  releaseDate: parseReleaseDate(issued),
});
const frieren = [vol(14, '2025.3'), vol(15, '2025.12')];

describe('summarizeShelfItem', () => {
  describe('持っている巻', () => {
    it('最大の巻数を出す', () => {
      expect(summarizeShelfItem([1, 2, 3], undefined, today).owned).toBe('3巻まで持っています');
    });

    it('抜けている巻があれば添える', () => {
      expect(summarizeShelfItem([1, 2, 5, 7], undefined, today).owned).toBe(
        '7巻まで持っています（抜け: 3巻・4巻・6巻）',
      );
    });

    it('1冊も持っていなければそう出す', () => {
      expect(summarizeShelfItem([], undefined, today).owned).toBe('まだ1冊も持っていません');
    });
  });

  describe('次の巻', () => {
    it('最新巻の情報がまだなければ出さない', () => {
      expect(summarizeShelfItem([1], undefined, today).next).toBeNull();
    });

    it('発売済みで持っていなければ「未購入」', () => {
      expect(summarizeShelfItem([14], frieren, today).next).toEqual({
        text: '15巻が発売済みです（2025年12月）',
        badge: { label: '未購入', tone: 'warning' },
      });
    });

    it('30日以内に出るなら「まもなく発売」', () => {
      expect(summarizeShelfItem([115], [vol(115, '2026.7'), vol(116, '2026-12-04')], today).next).toEqual({
        text: '116巻は2026年12月4日発売',
        badge: { label: 'まもなく発売', tone: 'info' },
      });
    });

    it('それより先なら「発売予定」（バッジなし）', () => {
      expect(summarizeShelfItem([3], [vol(3, '2026.6'), vol(4, '2027.3')], today).next).toEqual({
        text: '4巻は2027年3月発売予定',
      });
    });

    it('発売日が未定なら「未定」', () => {
      expect(summarizeShelfItem([3], [vol(3, '2026.6'), vol(4, '')], today).next).toEqual({
        text: '4巻の発売日は未定です',
        badge: { label: '未定', tone: 'neutral' },
      });
    });

    it('分かっている最新巻まで持っていれば「最新巻まで」', () => {
      expect(summarizeShelfItem([14, 15], frieren, today).next).toEqual({
        text: '分かっている最新巻まで持っています',
        badge: { label: '最新巻まで', tone: 'success' },
      });
    });
  });
});
