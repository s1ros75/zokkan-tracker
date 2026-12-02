import { graphql } from '@/gql';

export const SERIES_DETAIL = graphql(/* GraphQL */ `
  query SeriesDetail($id: ID!) {
    series(id: $id) {
      id
      title
      author
      publisher
      volumes {
        number
        isbn
        isSpecialEdition
        releaseDate {
          precision
          year
          month
          day
        }
      }
      ...SeriesCard
    }
  }
`);
