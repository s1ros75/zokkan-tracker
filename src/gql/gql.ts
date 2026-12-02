/* eslint-disable */
import * as types from './graphql';
import type { TypedDocumentNode as DocumentNode } from '@graphql-typed-document-node/core';

/**
 * Map of all GraphQL operations in the project.
 *
 * This map has several performance disadvantages:
 * 1. It is not tree-shakeable, so it will include all operations in the project.
 * 2. It is not minifiable, so the string of a GraphQL query will be multiple times inside the bundle.
 * 3. It does not support dead code elimination, so it will add unused operations.
 *
 * Therefore it is highly recommended to use the babel or swc plugin for production.
 * Learn more about it here: https://the-guild.dev/graphql/codegen/plugins/presets/preset-client#reducing-bundle-size
 */
type Documents = {
    "\n  fragment SeriesCard on Series {\n    id\n    title\n    author\n    publisher\n    volumes {\n      number\n      isbn\n      isSpecialEdition\n      releaseDate {\n        precision\n        year\n        month\n        day\n      }\n    }\n  }\n": typeof types.SeriesCardFragmentDoc,
    "\n  query SearchSeries($query: String!) {\n    searchSeries(query: $query) {\n      id\n      ...SeriesCard\n    }\n  }\n": typeof types.SearchSeriesDocument,
    "\n  query SeriesDetail($id: ID!) {\n    series(id: $id) {\n      id\n      title\n      author\n      publisher\n      volumes {\n        number\n        isbn\n        isSpecialEdition\n        releaseDate {\n          precision\n          year\n          month\n          day\n        }\n      }\n      ...SeriesCard\n    }\n  }\n": typeof types.SeriesDetailDocument,
    "\n  fragment ShelfItem on Series {\n    id\n    volumes {\n      number\n      isbn\n      isSpecialEdition\n      releaseDate {\n        precision\n        year\n        month\n        day\n      }\n    }\n  }\n": typeof types.ShelfItemFragmentDoc,
    "\n  query ShelfSeries($ids: [ID!]!) {\n    seriesByIds(ids: $ids) {\n      id\n      ...ShelfItem\n    }\n  }\n": typeof types.ShelfSeriesDocument,
};
const documents: Documents = {
    "\n  fragment SeriesCard on Series {\n    id\n    title\n    author\n    publisher\n    volumes {\n      number\n      isbn\n      isSpecialEdition\n      releaseDate {\n        precision\n        year\n        month\n        day\n      }\n    }\n  }\n": types.SeriesCardFragmentDoc,
    "\n  query SearchSeries($query: String!) {\n    searchSeries(query: $query) {\n      id\n      ...SeriesCard\n    }\n  }\n": types.SearchSeriesDocument,
    "\n  query SeriesDetail($id: ID!) {\n    series(id: $id) {\n      id\n      title\n      author\n      publisher\n      volumes {\n        number\n        isbn\n        isSpecialEdition\n        releaseDate {\n          precision\n          year\n          month\n          day\n        }\n      }\n      ...SeriesCard\n    }\n  }\n": types.SeriesDetailDocument,
    "\n  fragment ShelfItem on Series {\n    id\n    volumes {\n      number\n      isbn\n      isSpecialEdition\n      releaseDate {\n        precision\n        year\n        month\n        day\n      }\n    }\n  }\n": types.ShelfItemFragmentDoc,
    "\n  query ShelfSeries($ids: [ID!]!) {\n    seriesByIds(ids: $ids) {\n      id\n      ...ShelfItem\n    }\n  }\n": types.ShelfSeriesDocument,
};

/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 *
 *
 * @example
 * ```ts
 * const query = graphql(`query GetUser($id: ID!) { user(id: $id) { name } }`);
 * ```
 *
 * The query argument is unknown!
 * Please regenerate the types.
 */
export function graphql(source: string): unknown;

/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment SeriesCard on Series {\n    id\n    title\n    author\n    publisher\n    volumes {\n      number\n      isbn\n      isSpecialEdition\n      releaseDate {\n        precision\n        year\n        month\n        day\n      }\n    }\n  }\n"): (typeof documents)["\n  fragment SeriesCard on Series {\n    id\n    title\n    author\n    publisher\n    volumes {\n      number\n      isbn\n      isSpecialEdition\n      releaseDate {\n        precision\n        year\n        month\n        day\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query SearchSeries($query: String!) {\n    searchSeries(query: $query) {\n      id\n      ...SeriesCard\n    }\n  }\n"): (typeof documents)["\n  query SearchSeries($query: String!) {\n    searchSeries(query: $query) {\n      id\n      ...SeriesCard\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query SeriesDetail($id: ID!) {\n    series(id: $id) {\n      id\n      title\n      author\n      publisher\n      volumes {\n        number\n        isbn\n        isSpecialEdition\n        releaseDate {\n          precision\n          year\n          month\n          day\n        }\n      }\n      ...SeriesCard\n    }\n  }\n"): (typeof documents)["\n  query SeriesDetail($id: ID!) {\n    series(id: $id) {\n      id\n      title\n      author\n      publisher\n      volumes {\n        number\n        isbn\n        isSpecialEdition\n        releaseDate {\n          precision\n          year\n          month\n          day\n        }\n      }\n      ...SeriesCard\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment ShelfItem on Series {\n    id\n    volumes {\n      number\n      isbn\n      isSpecialEdition\n      releaseDate {\n        precision\n        year\n        month\n        day\n      }\n    }\n  }\n"): (typeof documents)["\n  fragment ShelfItem on Series {\n    id\n    volumes {\n      number\n      isbn\n      isSpecialEdition\n      releaseDate {\n        precision\n        year\n        month\n        day\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query ShelfSeries($ids: [ID!]!) {\n    seriesByIds(ids: $ids) {\n      id\n      ...ShelfItem\n    }\n  }\n"): (typeof documents)["\n  query ShelfSeries($ids: [ID!]!) {\n    seriesByIds(ids: $ids) {\n      id\n      ...ShelfItem\n    }\n  }\n"];

export function graphql(source: string) {
  return (documents as any)[source] ?? {};
}

export type DocumentType<TDocumentNode extends DocumentNode<any, any>> = TDocumentNode extends DocumentNode<  infer TType,  any>  ? TType  : never;