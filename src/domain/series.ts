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
  /** 分類。"NDC10:726.1"、"NDLC:Y84" のように「分類法:コード」の形 */
  subjects?: string[];
  /** レーベル名。NDLサーチの dcndl:seriesTitle（"サンデーGXコミックス" など） */
  labels?: string[];
  /** 出版国。NDLサーチの dcndl:publicationPlace（"JP"、翻訳版なら "US"・"FR" など） */
  publicationPlaces?: string[];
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

/**
 * シリーズを見分けるキー。空白・区切り記号・大文字小文字・全角半角の違いは無視する。
 * NDL本体は「薬屋のひとりごと : 猫猫の後宮謎解き手帳」、近刊データは「薬屋のひとりごと～猫猫の後宮謎解き手帳～」と書くため。
 */
export function seriesKey(title: string, author: string | null): string {
  const normalizedTitle = withoutReadings(title.normalize('NFKC'))
    .replace(/[\s:：~～〜・]/g, '')
    .toLowerCase();
  return `${normalizedTitle}|${author ?? ''}`;
}

/**
 * タイトルの中のかっこ書き（読み方など）を除く。NFKC で全角のかっこも半角にそろえてから使う。
 * 例: "玄人(プロ)のひとりごと" → "玄人のひとりごと"（同じ作品が、読み方を添えた書き方と添えない書き方の両方で登録されているため）
 */
function withoutReadings(title: string): string {
  return title.replace(/\([^()]*\)/g, '');
}

/** かっこ書きを含むタイトルか */
function hasReading(title: string): boolean {
  return /[(（][^()（）]*[)）]/.test(title);
}

/**
 * 漫画かどうか。このアプリは漫画の続刊を追うので、小説・画集・ムックなどは除く。
 * - 分類が NDLC Y84（漫画）、または NDC がちょうど 726.1（漫画。726.101 はムック・雑誌なので含めない）
 * - 分類があるときは分類だけで決める。漫画のレーベルから出る小説もあるため（『小説葬送のフリーレン～前奏～』は
 *   「少年サンデーコミックススペシャル」から出ているが、分類は小説の NDC 913.6）
 * - 近刊データには分類がないので、そのときだけレーベル名に「コミック」が入っていれば漫画とみなす（半角カナも NFKC で揃える）
 */
export function isComic(record: Pick<BookRecord, 'subjects' | 'labels'>): boolean {
  const subjects = record.subjects ?? [];
  if (subjects.length > 0) {
    return subjects.some((s) => s === 'NDLC:Y84' || /^NDC\d*:726\.1$/.test(s));
  }
  return (record.labels ?? []).some((label) => /コミック|comic/i.test(label.normalize('NFKC')));
}

/** 日本の出版国コード。提供元によって "JP" と "JA" の両方がある */
const JAPAN_PLACES = new Set(['JP', 'JA']);

/**
 * 日本で出た版か。翻訳版（アメリカの VIZ Media、フランスの Kurokawa など）を除くため。
 * 出版国が書かれていないデータは、ほかの提供元のデータを誤って除かないように日本の版とみなす。
 */
export function isJapaneseEdition(record: Pick<BookRecord, 'publicationPlaces'>): boolean {
  const places = record.publicationPlaces ?? [];
  return places.length === 0 || places.some((place) => JAPAN_PLACES.has(place.trim().toUpperCase()));
}

/**
 * シリーズ ID から NDLサーチを検索し直すときの検索語。
 * 副題の書き方が提供元で違う（" : " と「～」）ので、副題より前の部分だけで検索して、結果をキーで絞り込む。
 */
export function searchTitleFor(seriesTitle: string): string {
  // かっこ書き（読み方）もない書き方で登録されていることがあるので、除いて検索する
  const main = withoutReadings(seriesTitle.normalize('NFKC'))
    .split(/\s*:\s*|[～〜~]/)[0]
    .trim();
  return main || seriesTitle;
}

const PRECISION_RANK: Record<DatePrecision, number> = { DAY: 3, MONTH: 2, YEAR: 1, UNKNOWN: 0 };

type Draft = {
  series: Series;
  volumesByIsbn: Map<string, Volume>;
  /** シリーズ名を、巻数の欄がある（NDL本体の）データから取ったか */
  titleFromVolumeField: boolean;
};

/**
 * 書誌データを、シリーズと巻にまとめる。
 *
 * - 漫画以外（小説・画集・ムックなど）と、翻訳版（日本以外で出た版）は使わない
 * - ISBN のない本は使わない（巻数として使えない値が入っていることが多い）
 * - 同じ ISBN の本が複数の提供元から返ってきたら1冊にまとめ、発売日の精度が高い方を残す
 * - 巻数が読み取れない本（画集、ファンブック、「上」「下」など）はシリーズに入れない
 * - シリーズは「タイトル＋最初の著者」で見分ける。シリーズ名は、巻数の欄がある NDL本体のデータの書き方を優先する
 */
export function groupIntoSeries(records: readonly BookRecord[]): Series[] {
  const drafts = new Map<string, Draft>();

  for (const record of records) {
    if (!isComic(record) || !isJapaneseEdition(record)) continue;
    const isbn = record.isbn ? normalizeIsbn(record.isbn) : null;
    if (!isbn) continue;

    const parsed = parseVolume(record.title, record.volumeField);
    if (parsed.volumeNumber === null) continue;

    const author = record.creators[0] ? normalizeAuthor(record.creators[0]) : null;
    const key = seriesKey(parsed.seriesTitle, author);
    const hasVolumeField = record.volumeField !== undefined;
    let draft = drafts.get(key);
    if (!draft) {
      draft = {
        series: { title: parsed.seriesTitle, author, publisher: record.publisher ?? null, volumes: [] },
        volumesByIsbn: new Map(),
        titleFromVolumeField: hasVolumeField,
      };
      drafts.set(key, draft);
    } else if (
      (hasVolumeField && !draft.titleFromVolumeField) ||
      // どちらも NDL本体のデータなら、かっこ書き（読み方）のない書き方を優先する
      (hasVolumeField && hasReading(draft.series.title) && !hasReading(parsed.seriesTitle))
    ) {
      draft.series.title = parsed.seriesTitle;
      draft.titleFromVolumeField = true;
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
