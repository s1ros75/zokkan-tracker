/**
 * Next.js のサーバー起動時に1回だけ呼ばれる。
 * E2E テストでは MOCK_NDL=1 で起動し、サーバーから NDLサーチへのリクエストを MSW のモックに向ける
 * （外部 API に頼らず、毎回同じデータでテストするため）。本番では何もしない。
 */
export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs' && process.env.MOCK_NDL === '1') {
    const { server } = await import('../mocks/node');
    server.listen({ onUnhandledFrame: 'bypass' });
    console.warn('[mock] NDLサーチへのリクエストを MSW のモックに向けています（MOCK_NDL=1）');
  }
}
