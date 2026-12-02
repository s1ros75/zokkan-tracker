import { CachedCatalog } from '@/server/catalog/cached';
import { NdlCatalog } from '@/server/catalog/ndl';
import { createGraphQLServer } from '@/server/yoga';

// モジュールの読み込み時に1回だけ作り、同じサーバー上のリクエスト間でキャッシュを共有する
const catalog = new CachedCatalog(new NdlCatalog(), {
  ttlMs: 6 * 60 * 60 * 1000, // 近刊情報は1日に何度も変わらないので6時間
  maxEntries: 500,
});
const server = createGraphQLServer(catalog);

function handle(request: Request) {
  return server.handleRequest(request, {});
}

export { handle as GET, handle as POST };
