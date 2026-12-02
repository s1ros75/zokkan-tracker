import { graphql } from 'msw/graphql';

/**
 * BFF（/api/graphql）宛ての GraphQL 操作を受け止める MSW のリンク。
 * MSW 3 では GraphQL のモックを URL ごとに作る。オリジンは Storybook・Next.js で違うので * にしている。
 */
export const bff = graphql.link('*/api/graphql');
