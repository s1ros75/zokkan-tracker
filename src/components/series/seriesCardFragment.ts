import { graphql } from '@/gql';

/** シリーズのカードに必要な項目。検索結果・本棚・ホームで使い回す */
export const SERIES_CARD_FRAGMENT = graphql(/* GraphQL */ `
  fragment SeriesCard on Series {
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
  }
`);
