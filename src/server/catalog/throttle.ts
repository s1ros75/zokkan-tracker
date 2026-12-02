/**
 * 外部 API へのリクエストを1件ずつ順に、決まった間隔を空けて送る。
 * NDLサーチは同時リクエスト数に上限があり、大量にアクセスするサーバーは遮断されることがあるため、
 * 誰がどれだけ BFF を呼んでも、このサーバーから NDLサーチへ送る速さはここで抑える。
 */
export class RequestThrottle {
  private queue: Promise<unknown> = Promise.resolve();
  private lastStartedAt = Number.NEGATIVE_INFINITY;

  constructor(
    private readonly minIntervalMs: number,
    private readonly now: () => number = Date.now,
    private readonly wait: (ms: number) => Promise<unknown> = (ms) => new Promise((r) => setTimeout(r, ms)),
  ) {}

  /** 前のリクエストが終わり、前回の開始から minIntervalMs たってから fn を実行する */
  run<T>(fn: () => Promise<T>): Promise<T> {
    const result = this.queue.then(async () => {
      const waitMs = this.lastStartedAt + this.minIntervalMs - this.now();
      if (waitMs > 0) await this.wait(waitMs);
      this.lastStartedAt = this.now();
      return fn();
    });
    // 失敗しても次のリクエストは進める
    this.queue = result.catch(() => undefined);
    return result;
  }
}
