import { isCurrentNav } from './navItems';

describe('isCurrentNav', () => {
  it.each([
    ['/', '/', true],
    ['/', '/shelf', false],
    ['/shelf', '/shelf', true],
    ['/search', '/search', true],
    ['/shelf', '/shelfish', false], // 名前が似ているだけの URL は含めない
    ['/shelf', '/series/abc', false],
  ])('%s は %s のとき %s', (href, pathname, expected) => {
    expect(isCurrentNav(href, pathname)).toBe(expected);
  });
});
