import type { CodegenConfig } from '@graphql-codegen/cli';

const config: CodegenConfig = {
  schema: 'src/server/schema.ts',
  generates: {
    // リゾルバーの型。GraphQL の型をドメインの型に対応づける
    'src/server/__generated__/resolvers.ts': {
      plugins: ['typescript', 'typescript-resolvers'],
      config: {
        useTypeImports: true,
        enumsAsTypes: true,
        contextType: '../context#GraphQLContext',
        mappers: {
          Series: '../models#SeriesModel',
          // 生成される GraphQL の型と名前がぶつからないように別名で読み込む
          Volume: '../../domain/series#Volume as VolumeModel',
          ReleaseDate: '../../domain/releaseDate#ReleaseDate as ReleaseDateModel',
        },
      },
    },
    // 画面側のクエリの型。graphql() に書いたクエリから、結果と変数の型を作る
    'src/gql/': {
      documents: ['src/**/*.{ts,tsx}', '!src/server/**', '!src/gql/**'],
      preset: 'client',
      presetConfig: {
        // フラグメントの型を、使うコンポーネントの中でだけ読めるようにする（データの依存をコンポーネントに閉じる）
        fragmentMasking: { unmaskFunctionName: 'getFragmentData' },
      },
      config: {
        useTypeImports: true,
        enumsAsTypes: true,
      },
    },
  },
};

export default config;
