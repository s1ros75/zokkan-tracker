import type { ReleaseDate } from '@/domain/releaseDate';
import type { DatePrecision } from '@/gql/graphql';

type GraphQLReleaseDate = { precision: DatePrecision; year: number | null; month: number | null; day: number | null };

/** GraphQL の ReleaseDate を、domain の ReleaseDate に戻す（画面でも domain の表示・比較の処理を使うため） */
export function fromGraphQLReleaseDate(date: GraphQLReleaseDate): ReleaseDate {
  const { precision, year, month, day } = date;
  if (precision === 'DAY' && year !== null && month !== null && day !== null) return { precision, year, month, day };
  if (precision === 'MONTH' && year !== null && month !== null) return { precision, year, month };
  if (precision === 'YEAR' && year !== null) return { precision, year };
  return { precision: 'UNKNOWN' };
}

/** 日本時間の今日（YYYY-MM-DD）。発売済みかどうかの判定に使う */
export function todayInJapan(now: Date = new Date()): string {
  // sv-SE ロケールは日付を YYYY-MM-DD で書く
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Tokyo' }).format(now);
}
