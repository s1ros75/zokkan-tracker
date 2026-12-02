import { graphql } from '@/gql';

/** 本棚の1件に必要な項目（次の巻の判定に使う巻の一覧） */
export const SHELF_ITEM_FRAGMENT = graphql(/* GraphQL */ `
  fragment ShelfItem on Series {
    id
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

export const SHELF_SERIES = graphql(/* GraphQL */ `
  query ShelfSeries($ids: [ID!]!) {
    seriesByIds(ids: $ids) {
      id
      ...ShelfItem
    }
  }
`);
