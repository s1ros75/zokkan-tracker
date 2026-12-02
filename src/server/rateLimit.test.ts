/**
 * @jest-environment node
 */
import { FixedWindowRateLimiter, clientKey } from './rateLimit';

function setup(limit = 3, windowMs = 60_000) {
  let now = 0;
  const limiter = new FixedWindowRateLimiter(limit, windowMs, () => now, 2);
  return { limiter, advance: (ms: number) => (now += ms) };
}

describe('FixedWindowRateLimiter', () => {
  it('上限までは受け付け、超えたら断って、あと何秒かを返す', () => {
    const { limiter, advance } = setup(3);
    expect(limiter.hit('a')).toEqual({ allowed: true });
    expect(limiter.hit('a')).toEqual({ allowed: true });
    expect(limiter.hit('a')).toEqual({ allowed: true });
    advance(15_000);
    expect(limiter.hit('a')).toEqual({ allowed: false, retryAfterSeconds: 45 });
  });

  it('相手ごとに数える', () => {
    const { limiter } = setup(1);
    expect(limiter.hit('a')).toEqual({ allowed: true });
    expect(limiter.hit('b')).toEqual({ allowed: true });
    expect(limiter.hit('a').allowed).toBe(false);
  });

  it('区切りが終われば、また受け付ける', () => {
    const { limiter, advance } = setup(1);
    limiter.hit('a');
    expect(limiter.hit('a').allowed).toBe(false);
    advance(60_000);
    expect(limiter.hit('a')).toEqual({ allowed: true });
  });

  it('覚えている相手が多すぎたら、区切りが終わった相手を忘れる', () => {
    const { limiter, advance } = setup(1);
    limiter.hit('a');
    limiter.hit('b');
    advance(60_000);
    limiter.hit('c'); // a と b は区切りが終わっているので忘れる
    expect(limiter.hit('a')).toEqual({ allowed: true });
  });
});

describe('clientKey', () => {
  const request = (headers: Record<string, string>) => new Request('http://localhost/api/graphql', { headers });

  it('X-Forwarded-For の先頭を使う', () => {
    expect(clientKey(request({ 'x-forwarded-for': '203.0.113.1, 10.0.0.1' }))).toBe('203.0.113.1');
  });

  it('なければ X-Real-IP、それもなければ unknown', () => {
    expect(clientKey(request({ 'x-real-ip': '203.0.113.2' }))).toBe('203.0.113.2');
    expect(clientKey(request({}))).toBe('unknown');
  });
});
