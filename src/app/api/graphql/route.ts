import { CachedCatalog } from '@/server/catalog/cached';
import { NdlCatalog } from '@/server/catalog/ndl';
import { createGraphQLServer } from '@/server/yoga';

/**
 * キャッシュ付きの書誌カタログは、同じサーバー上のリクエスト間で共有する。
 * 開発サーバー（next dev）はコードを変えるとこのファイルを読み込み直すので、モジュールの変数に置くとキャッシュが消える。
 * globalThis に置いて、読み込み直しても使い続ける（本番では1回しか読み込まれないので、どちらでも同じ）
 */
const globalForCatalog = globalThis as typeof globalThis & { __zokkanCatalog?: CachedCatalog };

const catalog = (globalForCatalog.__zokkanCatalog ??= new CachedCatalog(new NdlCatalog(), {
  ttlMs: 6 * 60 * 60 * 1000, // 近刊情報は1日に何度も変わらないので6時間
  maxEntries: 500,
}));
const server = createGraphQLServer(catalog);

function handle(request: Request) {
  return server.handleRequest(request, {});
}

export { handle as GET, handle as POST };
