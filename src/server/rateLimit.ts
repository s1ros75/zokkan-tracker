/**
 * 1分などの区切りごとに、相手（IP アドレス）ごとのリクエスト数を数え、上限を超えたら断る。
 * サーバーのメモリで数えるので、サーバーが複数あるとサーバーごとの上限になる（大まかな歯止めとして使う）。
 */
export class FixedWindowRateLimiter {
  private readonly windows = new Map<string, { startedAt: number; count: number }>();

  constructor(
    private readonly limit: number,
    private readonly windowMs: number,
    private readonly now: () => number = Date.now,
    /** 覚えておく相手の数。超えたら、区切りが終わった相手を忘れる */
    private readonly maxKeys = 10_000,
  ) {}

  /** リクエストを1回数える。上限を超えていれば、あと何秒で受け付けるかを返す */
  hit(key: string): { allowed: true } | { allowed: false; retryAfterSeconds: number } {
    const now = this.now();
    const current = this.windows.get(key);
    if (!current || now - current.startedAt >= this.windowMs) {
      this.prune(now);
      this.windows.set(key, { startedAt: now, count: 1 });
      return { allowed: true };
    }
    current.count++;
    if (current.count <= this.limit) return { allowed: true };
    return { allowed: false, retryAfterSeconds: Math.ceil((current.startedAt + this.windowMs - now) / 1000) };
  }

  private prune(now: number): void {
    if (this.windows.size < this.maxKeys) return;
    for (const [key, window] of this.windows) {
      if (now - window.startedAt >= this.windowMs) this.windows.delete(key);
    }
  }
}

/** リクエストを送ってきた相手の IP アドレス。Vercel などのプロキシ越しなら X-Forwarded-For の先頭 */
export function clientKey(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  return forwarded || request.headers.get('x-real-ip') || 'unknown';
}
