/**
 * BFF の GraphQL スキーマ。
 * 本棚と所持状況はブラウザに置くので、BFF は読み取り専用（Mutation なし）。
 * 型は GraphQL Code Generator で src/server/__generated__/ に生成する（npm run codegen）。
 */
export const typeDefs = /* GraphQL */ `
  type Query {
    "タイトルで検索し、シリーズ単位で返す（S02 検索）"
    searchSeries(query: String!): [Series!]!
    "シリーズ詳細（S04）。見つからなければ null"
    series(id: ID!): Series
    "本棚に登録したシリーズをまとめて取る（S01 ホーム・S03 本棚）。見つからない ID は結果から除く"
    seriesByIds(ids: [ID!]!): [Series!]!
  }

  type Series {
    "タイトルと著者から作る ID。BFF はデータベースを持たないので、ID から検索条件を復元できる形にしている"
    id: ID!
    title: String!
    author: String
    publisher: String
    "巻数の昇順。同じ巻数なら通常版が先"
    volumes: [Volume!]!
  }

  type Volume {
    number: Int!
    title: String!
    isbn: String!
    releaseDate: ReleaseDate!
    isSpecialEdition: Boolean!
  }

  "発売日。精度に応じて month・day は null になる"
  type ReleaseDate {
    precision: DatePrecision!
    year: Int
    month: Int
    day: Int
  }

  enum DatePrecision {
    DAY
    MONTH
    YEAR
    UNKNOWN
  }
`;
