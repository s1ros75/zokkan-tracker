import type { BookCatalog } from './catalog/types';

/** リゾルバーに渡すもの。テストでは書誌カタログを差し替えられる */
export type GraphQLContext = {
  catalog: BookCatalog;
};
