import { toHalfWidth } from './normalize';

/** 発売日がどこまで決まっているか */
export type DatePrecision = 'DAY' | 'MONTH' | 'YEAR' | 'UNKNOWN';

export type ReleaseDate =
  | { precision: 'DAY'; year: number; month: number; day: number }
  | { precision: 'MONTH'; year: number; month: number }
  | { precision: 'YEAR'; year: number }
  | { precision: 'UNKNOWN' };

const UNKNOWN: ReleaseDate = { precision: 'UNKNOWN' };

function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

/**
 * NDLサーチの発売日の文字列を、精度つきで読む。
 * 例: "2026-12-04"（近刊・日まで） / "2026.7"（月まで） / "２０１２．１２．１５"（全角） / "2026"（年だけ）
 */
export function parseReleaseDate(raw: string | null | undefined): ReleaseDate {
  if (!raw) return UNKNOWN;
  const match = toHalfWidth(raw).trim().match(/^(\d{4})(?:[-./](\d{1,2})(?:[-./](\d{1,2}))?)?$/);
  if (!match) return UNKNOWN;

  const year = Number(match[1]);
  if (match[2] === undefined) return { precision: 'YEAR', year };

  const month = Number(match[2]);
  if (month < 1 || month > 12) return UNKNOWN;
  if (match[3] === undefined) return { precision: 'MONTH', year, month };

  const day = Number(match[3]);
  if (day < 1 || day > daysInMonth(year, month)) return UNKNOWN;
  return { precision: 'DAY', year, month, day };
}

const pad = (n: number) => String(n).padStart(2, '0');

/**
 * 並べ替えと比較に使う日付（YYYY-MM-DD）。
 * 月までしか決まっていなければその月の末日、年だけなら年末として扱う。未定は null。
 */
export function releaseDateSortKey(date: ReleaseDate): string | null {
  switch (date.precision) {
    case 'DAY':
      return `${date.year}-${pad(date.month)}-${pad(date.day)}`;
    case 'MONTH':
      return `${date.year}-${pad(date.month)}-${pad(daysInMonth(date.year, date.month))}`;
    case 'YEAR':
      return `${date.year}-12-31`;
    case 'UNKNOWN':
      return null;
  }
}

/** 画面に出す文字列。例: "2026年12月4日" / "2027年3月" / "未定" */
export function formatReleaseDate(date: ReleaseDate): string {
  switch (date.precision) {
    case 'DAY':
      return `${date.year}年${date.month}月${date.day}日`;
    case 'MONTH':
      return `${date.year}年${date.month}月`;
    case 'YEAR':
      return `${date.year}年`;
    case 'UNKNOWN':
      return '未定';
  }
}
