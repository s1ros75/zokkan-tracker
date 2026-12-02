import { graphql } from '@/gql';

export const SEARCH_SERIES = graphql(/* GraphQL */ `
  query SearchSeries($query: String!) {
    searchSeries(query: $query) {
      id
      ...SeriesCard
    }
  }
`);
