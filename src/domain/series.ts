import { toHalfWidth } from './normalize';
import { type DatePrecision, type ReleaseDate, parseReleaseDate } from './releaseDate';
import { parseVolume } from './volume';

/** 書誌 API から取ってきた本1冊分の情報（API の種類に依存しない形） */
export type BookRecord = {
  title: string;
  /** 巻数の欄。NDLサーチの dcndl:volume */
  volumeField?: string;
  creators: string[];
  publisher?: string;
  isbn?: string;
  /** 発売日の文字列。NDLサーチの dcterms:issued */
  issued?: string;
};

export type Volume = {
  number: number;
  title: string;
  isbn: string;
  releaseDate: ReleaseDate;
  isSpecialEdition: boolean;
};

export type Series = {
  title: string;
  author: string | null;
  publisher: string | null;
  /** 巻数の昇順。同じ巻数なら通常版が先 */
  volumes: Volume[];
};

/**
 * 著者名をそろえる。提供元ごとに書き方が違うため。
 * 例: "尾田, 栄一郎, 1975-" / "尾田 栄一郎" / "尾田/栄一郎" → "尾田栄一郎"
 */
export function normalizeAuthor(name: string): string {
  return toHalfWidth(name)
    .replace(/,\s*\d{4}-(\d{4})?\s*$/, '') // 生年・没年
    .replace(/[\s,/]/g, '');
}

/** ISBN を数字だけの13桁にそろえる。10桁なら13桁に直す。読めなければ null */
export function normalizeIsbn(raw: string): string | null {
  const digits = toHalfWidth(raw).replace(/[^0-9X]/gi, '').toUpperCase();
  if (/^\d{13}$/.test(digits)) return digits;
  if (!/^\d{9}[\dX]$/.test(digits)) return null;

  const body = `978${digits.slice(0, 9)}`;
  const sum = [...body].reduce((acc, ch, i) => acc + Number(ch) * (i % 2 === 0 ? 1 : 3), 0);
  return `${body}${(10 - (sum % 10)) % 10}`;
}

/** シリーズを見分けるキー。タイトルの空白と大文字小文字の違いは無視する */
export function seriesKey(title: string, author: string | null): string {
  return `${toHalfWidth(title).replace(/\s/g, '').toLowerCase()}|${author ?? ''}`;
}

const PRECISION_RANK: Record<DatePrecision, number> = { DAY: 3, MONTH: 2, YEAR: 1, UNKNOWN: 0 };

type Draft = { series: Series; volumesByIsbn: Map<string, Volume> };

/**
 * 書誌データを、シリーズと巻にまとめる。
 *
 * - ISBN のない本は使わない（巻数として使えない値が入っていることが多い）
 * - 同じ ISBN の本が複数の提供元から返ってきたら1冊にまとめ、発売日の精度が高い方を残す
 * - 巻数が読み取れない本（画集、ファンブック、「上」「下」など）はシリーズに入れない
 * - シリーズは「タイトル＋最初の著者」で見分ける
 */
export function groupIntoSeries(records: readonly BookRecord[]): Series[] {
  const drafts = new Map<string, Draft>();

  for (const record of records) {
    const isbn = record.isbn ? normalizeIsbn(record.isbn) : null;
    if (!isbn) continue;

    const parsed = parseVolume(record.title, record.volumeField);
    if (parsed.volumeNumber === null) continue;

    const author = record.creators[0] ? normalizeAuthor(record.creators[0]) : null;
    const key = seriesKey(parsed.seriesTitle, author);
    let draft = drafts.get(key);
    if (!draft) {
      draft = {
        series: { title: parsed.seriesTitle, author, publisher: record.publisher ?? null, volumes: [] },
        volumesByIsbn: new Map(),
      };
      drafts.set(key, draft);
    }

    const volume: Volume = {
      number: parsed.volumeNumber,
      title: toHalfWidth(record.title).replace(/\s+/g, ' ').trim(),
      isbn,
      releaseDate: parseReleaseDate(record.issued),
      isSpecialEdition: parsed.isSpecialEdition,
    };
    const existing = draft.volumesByIsbn.get(isbn);
    if (!existing || PRECISION_RANK[volume.releaseDate.precision] > PRECISION_RANK[existing.releaseDate.precision]) {
      draft.volumesByIsbn.set(isbn, volume);
    }
  }

  return [...drafts.values()]
    .map(({ series, volumesByIsbn }) => ({
      ...series,
      volumes: [...volumesByIsbn.values()].sort(
        (a, b) => a.number - b.number || Number(a.isSpecialEdition) - Number(b.isSpecialEdition),
      ),
    }))
    .sort((a, b) => b.volumes.length - a.volumes.length);
}
