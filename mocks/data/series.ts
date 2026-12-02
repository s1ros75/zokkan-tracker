import type { SeriesCardFragment } from '@/gql/graphql';

/**
 * Storybook と GraphQL のモックで使うシリーズのデータ（ブラウザでも読めるように、ファイルは読まない）。
 * 巻数と発売日は 2026-12-02 の NDLサーチ検証で実際に返ってきた値をもとにしている。
 */
type Volume = SeriesCardFragment['volumes'][number];

const volume = (number: number, isbn: string, date: Partial<Volume['releaseDate']>, isSpecialEdition = false) => ({
  __typename: 'Volume' as const,
  number,
  isbn,
  isSpecialEdition,
  releaseDate: {
    __typename: 'ReleaseDate' as const,
    precision: date.precision ?? 'UNKNOWN',
    year: date.year ?? null,
    month: date.month ?? null,
    day: date.day ?? null,
  },
});

export const onePiece = {
  __typename: 'Series' as const,
  id: 'one-piece',
  title: 'ONE PIECE',
  author: '尾田栄一郎',
  publisher: '集英社',
  volumes: [
    volume(114, '9784088850191', { precision: 'MONTH', year: 2026, month: 3 }),
    volume(115, '9784088851303', { precision: 'MONTH', year: 2026, month: 7 }),
    volume(116, '9784088852348', { precision: 'DAY', year: 2026, month: 12, day: 4 }),
  ],
};

export const frieren = {
  __typename: 'Series' as const,
  id: 'frieren',
  title: '葬送のフリーレン',
  author: '山田鐘人',
  publisher: '小学館',
  volumes: [
    volume(14, '9784098540174', { precision: 'MONTH', year: 2025, month: 3 }),
    volume(15, '9784098543465', { precision: 'MONTH', year: 2025, month: 12 }),
  ],
};

export const maomao = {
  __typename: 'Series' as const,
  id: 'maomao',
  title: '薬屋のひとりごと : 猫猫の後宮謎解き手帳',
  author: '日向夏',
  publisher: '小学館',
  volumes: [
    volume(22, '9784091582294', { precision: 'MONTH', year: 2026, month: 6 }),
    volume(23, '9784099432492', { precision: 'DAY', year: 2026, month: 12, day: 14 }, true),
  ],
};

/** タイトルと著者が長いシリーズ（折り返しの確認用） */
export const longTitle = {
  __typename: 'Series' as const,
  id: 'long-title',
  title: 'とても長いタイトルの漫画が折り返されても崩れないことを確かめるためのシリーズ名 : 副題もそれなりに長い',
  author: '著者名がとても長い作家',
  publisher: 'とても長い名前の出版社',
  volumes: [volume(3, '9780000000003', { precision: 'UNKNOWN' })],
};

export const allSeries = [onePiece, frieren, maomao];
