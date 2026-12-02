import { createSchema, createYoga } from 'graphql-yoga';

import { NdlCatalog } from './catalog/ndl';
import type { BookCatalog } from './catalog/types';
import type { GraphQLContext } from './context';
import { resolvers } from './resolvers';
import { typeDefs } from './schema';

export const schema = createSchema<GraphQLContext>({ typeDefs, resolvers });

/** BFF の GraphQL サーバー。書誌カタログを差し替えられるように関数にしている */
export function createGraphQLServer(catalog: BookCatalog = new NdlCatalog()) {
  return createYoga<object, GraphQLContext>({
    schema,
    graphqlEndpoint: '/api/graphql',
    context: () => ({ catalog }),
    fetchAPI: { Response },
    // 開発中だけ GraphiQL（ブラウザで試せる画面）を出す
    graphiql: process.env.NODE_ENV === 'development',
    // テストではリクエストごとのログを出さない
    logging: process.env.NODE_ENV !== 'test',
  });
}
