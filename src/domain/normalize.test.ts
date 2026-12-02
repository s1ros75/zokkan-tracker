import { toHalfWidth } from './normalize';

describe('toHalfWidth', () => {
  it('全角の数字と記号を半角にする', () => {
    expect(toHalfWidth('２０１２．１２')).toBe('2012.12');
  });

  it('全角の英字と全角スペースを半角にする', () => {
    expect(toHalfWidth('ＯＮＥ　ＰＩＥＣＥ')).toBe('ONE PIECE');
  });

  it('かな・漢字はそのまま残す', () => {
    expect(toHalfWidth('葬送のフリーレン（１２）')).toBe('葬送のフリーレン(12)');
  });
});
