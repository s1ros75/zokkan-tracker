/**
 * @jest-environment node
 */
import { http, HttpResponse } from 'msw';

import { server } from '../../../mocks/node';

import { NDL_OPENSEARCH_ENDPOINT, NdlCatalog } from './ndl';
import { RequestThrottle } from './throttle';

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe('NdlCatalog', () => {
  const catalog = new NdlCatalog();

  it('図書の書誌データを取り出す（CD などは除く）', async () => {
    const records = await catalog.searchByTitle('ONE PIECE');
    expect(records).toContainEqual({
      title: 'ONE PIECE',
      volumeField: '巻114',
      creators: ['尾田, 栄一郎, 1975-'],
      publisher: '集英社',
      isbn: '978-4-08-885019-1',
      issued: '2026.3',
      subjects: expect.arrayContaining(['NDLC:Y84']),
      labels: ['ジャンプコミックス'],
      publicationPlaces: ['JP'],
    });
  });

  describe('jpro に絞った検索', () => {
    const requested: string[] = [];

    beforeEach(() => {
      requested.length = 0;
      server.events.on('request:start', ({ request }) => {
        requested.push(new URL(request.url).searchParams.get('dpid') ?? '(なし)');
      });
    });

    afterEach(() => server.events.removeAllListeners());

    it('ヒットが500件を超える作品だけ行い、本編と近刊を取る', async () => {
      const records = await catalog.searchByTitle('ONE PIECE');
      expect(requested).toEqual(['(なし)', 'jpro']);
      expect(records.map((r) => r.title)).toContain('ONE PIECE 116');
    });

    it('どの検索も、資料種別を「図書」に絞る（CD・雑誌記事などを NDLサーチ側で除いて速くする）', async () => {
      const mediaTypes: (string | null)[] = [];
      server.events.on('request:start', ({ request }) => {
        mediaTypes.push(new URL(request.url).searchParams.get('mediatype'));
      });
      await catalog.searchByTitle('ONE PIECE');
      expect(mediaTypes).toEqual(['books', 'books']);
    });

    it('500件以内なら行わない（jpro の検索は遅いため）', async () => {
      await catalog.searchByTitle('葬送のフリーレン');
      expect(requested).toEqual(['(なし)']);
    });
  });

  it('出版国を読む（翻訳版の見分けに使う）', async () => {
    const records = await catalog.searchByTitle('SPY×FAMILY');
    expect(new Set(records.map((r) => r.publicationPlaces?.join(',')))).toEqual(new Set(['JP', 'US', 'FR']));
  });

  it('近刊データのレーベル（半角カナ）を読む', async () => {
    const records = await catalog.searchByTitle('薬屋のひとりごと');
    expect(records).toContainEqual(
      expect.objectContaining({ title: '薬屋のひとりごと外伝 小蘭回想録（2）', subjects: [], labels: ['ﾋﾞｯｸﾞｶﾞﾝｶﾞﾝｺﾐｯｸｽ'] }),
    );
  });

  it('近刊データ（巻数の欄が空で、発売日が日まで）も取り出す', async () => {
    const records = await catalog.searchByTitle('ONE PIECE');
    expect(records).toContainEqual(
      expect.objectContaining({ title: 'ONE PIECE 116', volumeField: undefined, issued: '2026-12-04' }),
    );
  });

  it('巻数の欄が数字だけでも文字列のまま読む', async () => {
    const records = await catalog.searchByTitle('ONE PIECE');
    expect(records.map((r) => r.volumeField)).toContain('10089');
  });

  it('見つからなければ空', async () => {
    expect(await catalog.searchByTitle('存在しないタイトル')).toEqual([]);
  });

  describe('HTTP 429（リクエストが多すぎる）', () => {
    const waits: number[] = [];
    // 429 のやり直しで待つ時間だけを記録したいので、リクエストの間隔は空けない
    const patientCatalog = new NdlCatalog(
      undefined,
      async (ms) => {
        waits.push(ms);
      },
      new RequestThrottle(0),
    );

    beforeEach(() => {
      waits.length = 0;
    });

    it('Retry-After だけ待ってやり直す', async () => {
      let calls = 0;
      server.use(
        http.get(NDL_OPENSEARCH_ENDPOINT, () => {
          calls++;
          // 2回目以降は何も返さず、既定のハンドラー（フィクスチャ）に任せる
          if (calls === 1) {
            return new HttpResponse('Too Many Requests', { status: 429, headers: { 'Retry-After': '2' } });
          }
        }),
      );
      const records = await patientCatalog.searchByTitle('葬送のフリーレン');
      expect(waits).toEqual([2000]);
      expect(records.length).toBeGreaterThan(0);
    });

    it('待つ時間は5秒までに抑える', async () => {
      let calls = 0;
      server.use(
        http.get(NDL_OPENSEARCH_ENDPOINT, () => {
          calls++;
          // 2回目以降は何も返さず、既定のハンドラー（フィクスチャ）に任せる
          if (calls === 1) {
            return new HttpResponse('Too Many Requests', { status: 429, headers: { 'Retry-After': '60' } });
          }
        }),
      );
      await patientCatalog.searchByTitle('葬送のフリーレン');
      expect(waits).toEqual([5000]);
    });

    it('2回やり直してもだめなら例外にする', async () => {
      server.use(http.get(NDL_OPENSEARCH_ENDPOINT, () => new HttpResponse('Too Many Requests', { status: 429 })));
      await expect(patientCatalog.searchByTitle('葬送のフリーレン')).rejects.toThrow('HTTP 429');
      expect(waits).toEqual([1000, 1000]);
    });
  });

  it('NDLサーチがエラーを返したら例外にする', async () => {
    await expect(catalog.searchByTitle('障害テスト')).rejects.toThrow('HTTP 503');
  });
});
