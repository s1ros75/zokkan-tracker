import { RequestThrottle } from './throttle';

function setup(minIntervalMs = 500) {
  let now = 0;
  const waits: number[] = [];
  const throttle = new RequestThrottle(
    minIntervalMs,
    () => now,
    async (ms) => {
      waits.push(ms);
      now += ms;
    },
  );
  return { throttle, waits, advance: (ms: number) => (now += ms) };
}

describe('RequestThrottle', () => {
  it('同時に頼まれても1件ずつ順に実行する', async () => {
    const { throttle } = setup(0);
    const log: string[] = [];
    const task = (name: string) => async () => {
      log.push(`${name} 開始`);
      await Promise.resolve();
      log.push(`${name} 終了`);
      return name;
    };
    const results = await Promise.all([throttle.run(task('A')), throttle.run(task('B'))]);
    expect(results).toEqual(['A', 'B']);
    expect(log).toEqual(['A 開始', 'A 終了', 'B 開始', 'B 終了']);
  });

  it('前回の開始から間隔を空ける', async () => {
    const { throttle, waits } = setup(500);
    await throttle.run(async () => 'A');
    await throttle.run(async () => 'B');
    expect(waits).toEqual([500]);
  });

  it('十分に時間がたっていれば待たない', async () => {
    const { throttle, waits, advance } = setup(500);
    await throttle.run(async () => 'A');
    advance(1000);
    await throttle.run(async () => 'B');
    expect(waits).toEqual([]);
  });

  it('前のリクエストが失敗しても、次は実行する', async () => {
    const { throttle } = setup(0);
    await expect(throttle.run(async () => Promise.reject(new Error('失敗')))).rejects.toThrow('失敗');
    await expect(throttle.run(async () => '成功')).resolves.toBe('成功');
  });
});
