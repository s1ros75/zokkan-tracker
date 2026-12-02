import { type ReleaseDate, formatReleaseDate, releaseDateSortKey } from '@/domain/releaseDate';

const WEEKDAYS = ['日', '月', '火', '水', '木', '金', '土'] as const;
const DAY_MS = 24 * 60 * 60 * 1000;

function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / DAY_MS);
}

export type Timing = {
  /** 発売日の表示。日まで分かっていれば曜日を付ける。例: "12月4日(金)" / "2027年3月" / "未定" */
  date: string;
  /** 今日から見た時期。例: "あと2日" / "今日発売" / "発売済み"。分からなければ null */
  relative: string | null;
};

/**
 * ホームに出す発売日の表示を作る。
 * 今年の日付は年を省き、曜日を付けて、いつ買いに行けばよいかが分かるようにする。
 */
export function describeTiming(date: ReleaseDate, today: string): Timing {
  if (date.precision === 'UNKNOWN') return { date: '未定', relative: null };

  const key = releaseDateSortKey(date);
  const sameYear = date.year === Number(today.slice(0, 4));

  if (date.precision === 'DAY') {
    const weekday = WEEKDAYS[new Date(Date.UTC(date.year, date.month - 1, date.day)).getUTCDay()];
    const label = `${sameYear ? '' : `${date.year}年`}${date.month}月${date.day}日(${weekday})`;
    const days = daysBetween(today, key ?? today);
    const relative = days > 0 ? `あと${days}日` : days === 0 ? '今日発売' : '発売済み';
    return { date: label, relative };
  }

  // 月まで・年までしか分からない
  const days = key ? daysBetween(today, key) : null;
  return { date: formatReleaseDate(date), relative: days !== null && days <= 0 ? '発売済み' : null };
}
