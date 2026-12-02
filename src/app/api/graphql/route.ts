import { CachedCatalog } from '@/server/catalog/cached';
import { NdlCatalog } from '@/server/catalog/ndl';
import { FixedWindowRateLimiter, clientKey } from '@/server/rateLimit';
import { createGraphQLServer } from '@/server/yoga';

/**
 * 1回のリクエストにかけられる最大時間（秒）。Vercel などがこの値で打ち切る。
 * NDLサーチは作品によって1回 60 秒近くかかり、本棚のシリーズは1件ずつ順に取りに行くので、長めにしている
 */
export const maxDuration = 300;

/** 同じ相手（IP アドレス）から1分間に受け付けるリクエスト数 */
const REQUESTS_PER_MINUTE = 60;

/**
 * キャッシュ付きの書誌カタログと回数の上限は、同じサーバー上のリクエスト間で共有する。
 * 開発サーバー（next dev）はコードを変えるとこのファイルを読み込み直すので、モジュールの変数に置くと消える。
 * globalThis に置いて、読み込み直しても使い続ける（本番では1回しか読み込まれないので、どちらでも同じ）
 */
const shared = globalThis as typeof globalThis & {
  __zokkanCatalog?: CachedCatalog;
  __zokkanRateLimiter?: FixedWindowRateLimiter;
};

const catalog = (shared.__zokkanCatalog ??= new CachedCatalog(new NdlCatalog(), {
  ttlMs: 6 * 60 * 60 * 1000, // 近刊情報は1日に何度も変わらないので6時間
  maxEntries: 500,
}));
const rateLimiter = (shared.__zokkanRateLimiter ??= new FixedWindowRateLimiter(REQUESTS_PER_MINUTE, 60_000));
const server = createGraphQLServer(catalog);

/** E2E テスト（MOCK_NDL=1）は同じ相手から短時間に多く呼ぶうえ、NDLサーチにも届かないので、回数の上限をかけない */
const rateLimitEnabled = process.env.MOCK_NDL !== '1';

function handle(request: Request) {
  if (rateLimitEnabled) {
    const result = rateLimiter.hit(clientKey(request));
    if (!result.allowed) {
      return Response.json(
        {
          errors: [
            {
              message: 'リクエストが多すぎます。少し時間をおいてからお試しください。',
              extensions: { code: 'RATE_LIMITED' },
            },
          ],
        },
        { status: 429, headers: { 'Retry-After': String(result.retryAfterSeconds) } },
      );
    }
  }
  return server.handleRequest(request, {});
}

export { handle as GET, handle as POST };
