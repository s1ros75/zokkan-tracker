/**
 * @jest-environment node
 */
import { server } from '../../../mocks/node';

import { NdlCatalog } from './ndl';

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
    });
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

  it('NDLサーチがエラーを返したら例外にする', async () => {
    await expect(catalog.searchByTitle('障害テスト')).rejects.toThrow('HTTP 503');
  });
});
