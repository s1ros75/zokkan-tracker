import { ApolloClient, HttpLink, InMemoryCache } from '@apollo/client';

/**
 * ブラウザから BFF（/api/graphql）を呼ぶ Apollo Client を作る。
 * Storybook では MSW が GraphQL の操作名でリクエストを受け止めるので、同じ設定のまま使える。
 */
export function makeApolloClient(): ApolloClient {
  return new ApolloClient({
    link: new HttpLink({ uri: '/api/graphql' }),
    cache: new InMemoryCache({
      typePolicies: {
        // 巻は ISBN で見分ける。ReleaseDate は ID を持たないので、巻の中に埋め込んで扱う
        Volume: { keyFields: ['isbn'] },
        ReleaseDate: { keyFields: false },
      },
    }),
  });
}
