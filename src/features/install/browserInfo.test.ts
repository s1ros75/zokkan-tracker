import { shouldShowInstallHint } from './browserInfo';

const iphoneSafari =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 19_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/19.1 Mobile/15E148 Safari/604.1';
const ipadSafari =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/19.1 Safari/605.1.15';
const iphoneChrome =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 19_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/142.0.0.0 Mobile/15E148 Safari/604.1';
const iphoneLine =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 19_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Safari/604.1 Line/15.0.0';
const androidChrome =
  'Mozilla/5.0 (Linux; Android 16) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Mobile Safari/537.36';

describe('shouldShowInstallHint', () => {
  it('iPhone の Safari で、ホーム画面のアプリとして開いていなければ出す', () => {
    expect(shouldShowInstallHint({ userAgent: iphoneSafari, maxTouchPoints: 5, standalone: false })).toBe(true);
  });

  it('iPad の Safari（Mac と同じ userAgent）でも出す', () => {
    expect(shouldShowInstallHint({ userAgent: ipadSafari, maxTouchPoints: 5, standalone: false })).toBe(true);
  });

  it('Mac の Safari では出さない', () => {
    expect(shouldShowInstallHint({ userAgent: ipadSafari, maxTouchPoints: 0, standalone: false })).toBe(false);
  });

  it('ホーム画面のアプリとして開いていたら出さない', () => {
    expect(shouldShowInstallHint({ userAgent: iphoneSafari, maxTouchPoints: 5, standalone: true })).toBe(false);
  });

  it.each([
    ['iPhone の Chrome', iphoneChrome],
    ['LINE のアプリ内ブラウザ', iphoneLine],
    ['Android の Chrome', androidChrome],
  ])('%s では出さない', (_, userAgent) => {
    expect(shouldShowInstallHint({ userAgent, maxTouchPoints: 5, standalone: false })).toBe(false);
  });
});
