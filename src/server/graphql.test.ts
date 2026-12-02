/**
 * @jest-environment node
 */
import { server } from '../../mocks/node';

import { encodeSeriesId } from './seriesId';
import { createGraphQLServer } from './yoga';

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

const graphql = createGraphQLServer();

async function execute(query: string, variables?: Record<string, unknown>) {
  const response = await graphql.fetch('http://localhost/api/graphql', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables }),
  });
  return response.json();
}

const SERIES_FIELDS = /* GraphQL */ `
  id
  title
  author
  volumes {
    number
    isbn
    isSpecialEdition
    releaseDate {
      precision
      year
      month
      day
    }
  }
`;

describe('searchSeries', () => {
  it('検索結果をシリーズと巻にまとめて返す', async () => {
    const { data } = await execute(`query ($q: String!) { searchSeries(query: $q) { ${SERIES_FIELDS} } }`, {
      q: 'ONE PIECE',
    });

    const onePiece = data.searchSeries[0];
    expect(onePiece).toMatchObject({ title: 'ONE PIECE', author: '尾田栄一郎' });
    // 「巻千」「10089」は ISBN がないので入らない。116巻は近刊データから入る
    expect(onePiece.volumes.map((v: { number: number }) => v.number)).toEqual([114, 115, 116]);
    expect(onePiece.volumes[2].releaseDate).toEqual({ precision: 'DAY', year: 2026, month: 12, day: 4 });
    expect(onePiece.volumes[0].releaseDate).toEqual({ precision: 'MONTH', year: 2026, month: 3, day: null });
  });

  it('漫画以外（ムック）は返さない', async () => {
    const { data } = await execute(`{ searchSeries(query: "ONE PIECE") { title } }`);
    expect(data.searchSeries.map((s: { title: string }) => s.title)).toEqual(['ONE PIECE']);
  });

  it('小説を除き、副題の書き方が違う近刊も同じシリーズに入れる', async () => {
    const { data } = await execute(
      `{ searchSeries(query: "薬屋のひとりごと") { title volumes { number isSpecialEdition } } }`,
    );
    const byTitle = Object.fromEntries(
      data.searchSeries.map((s: { title: string; volumes: { number: number; isSpecialEdition: boolean }[] }) => [
        s.title,
        s.volumes.map((v) => `${v.number}${v.isSpecialEdition ? '特' : ''}`),
      ]),
    );
    expect(byTitle).toEqual({
      // 小説（ヒーロー文庫）の16巻は入らない
      薬屋のひとりごと: ['16', '17'],
      // NDL本体の22巻（2つの提供元）と、近刊データの23巻（ポストカード付き）がひとつのシリーズになる
      '薬屋のひとりごと : 猫猫の後宮謎解き手帳': ['22', '22', '23特'],
      薬屋のひとりごと外伝小蘭回想録: ['1', '2', '2特'],
    });
  });

  it('翻訳版（アメリカ版・フランス版）は返さず、日本語版だけを返す', async () => {
    const { data } = await execute(`{ searchSeries(query: "SPY×FAMILY") { title volumes { number } } }`);
    expect(data.searchSeries).toEqual([{ title: 'SPY×FAMILY', volumes: [{ number: 17 }, { number: 18 }] }]);
  });

  it('100文字を超える検索語はエラー（NDLサーチには送らない）', async () => {
    const { errors } = await execute(`query ($q: String!) { searchSeries(query: $q) { id } }`, { q: 'あ'.repeat(101) });
    expect(errors[0]).toMatchObject({ message: '検索語は 100 文字までです', extensions: { code: 'BAD_USER_INPUT' } });
  });

  it('空の検索語なら空', async () => {
    const { data } = await execute(`{ searchSeries(query: "  ") { id } }`);
    expect(data.searchSeries).toEqual([]);
  });

  it('NDLサーチが落ちていたらエラーを返す（内部の詳細は隠す）', async () => {
    const { data, errors } = await execute(`{ searchSeries(query: "障害テスト") { id } }`);
    expect(data).toBeNull();
    expect(errors[0].message).toBe('Unexpected error.');
  });
});

describe('series', () => {
  it('検索結果の ID でシリーズ詳細を取れる', async () => {
    const search = await execute(`{ searchSeries(query: "葬送のフリーレン") { id } }`);
    const id = search.data.searchSeries[0].id;

    const { data } = await execute(`query ($id: ID!) { series(id: $id) { ${SERIES_FIELDS} } }`, { id });
    expect(data.series).toMatchObject({ id, title: '葬送のフリーレン', author: '山田鐘人' });
    // 14・15巻は2つの提供元から別の ISBN で返る（片方は特装版）。ファンブックは巻数がないので入らない
    expect(data.series.volumes.map((v: { number: number }) => v.number)).toEqual([14, 14, 15, 15]);
  });

  it('副題のあるシリーズも、ID から近刊まで含めて取れる', async () => {
    const id = encodeSeriesId({ title: '薬屋のひとりごと : 猫猫の後宮謎解き手帳', author: '日向夏' });
    const { data } = await execute(`query ($id: ID!) { series(id: $id) { title volumes { number } } }`, { id });
    expect(data.series.volumes.map((v: { number: number }) => v.number)).toEqual([22, 22, 23]);
  });

  it('不正な ID なら null', async () => {
    const { data } = await execute(`{ series(id: "でたらめ") { id } }`);
    expect(data.series).toBeNull();
  });

  it('見つからないシリーズなら null', async () => {
    const id = encodeSeriesId({ title: '存在しないタイトル', author: null });
    const { data } = await execute(`query ($id: ID!) { series(id: $id) { id } }`, { id });
    expect(data.series).toBeNull();
  });
});

describe('seriesByIds', () => {
  it('複数のシリーズを入力の順に返し、見つからないものは除く', async () => {
    const ids = [
      encodeSeriesId({ title: '葬送のフリーレン', author: '山田鐘人' }),
      encodeSeriesId({ title: '存在しないタイトル', author: null }),
      encodeSeriesId({ title: 'ONE PIECE', author: '尾田栄一郎' }),
    ];
    const { data } = await execute(`query ($ids: [ID!]!) { seriesByIds(ids: $ids) { title } }`, { ids });
    expect(data.seriesByIds).toEqual([{ title: '葬送のフリーレン' }, { title: 'ONE PIECE' }]);
  });

  it('101件以上はエラー', async () => {
    const ids = Array.from({ length: 101 }, (_, i) => encodeSeriesId({ title: `作品${i}`, author: null }));
    const { errors } = await execute(`query ($ids: [ID!]!) { seriesByIds(ids: $ids) { id } }`, { ids });
    expect(errors[0].extensions.code).toBe('BAD_USER_INPUT');
  });
});
