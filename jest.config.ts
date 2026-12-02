import type { Config } from 'jest';
import nextJest from 'next/jest.js';

const createJestConfig = nextJest({ dir: './' });

/**
 * node_modules の中でも Jest 用に変換するパッケージ。
 * MSW 3 とその依存は ES モジュールだけで配布されているので、CommonJS に変換しないと読めない。
 * 後半は next/jest がもともと変換しているもの。
 */
const transformedPackages = [
  'msw',
  '@mswjs',
  '@open-draft',
  'outvariant',
  'strict-event-emitter',
  'until-async',
  'rettime',
  '@msw/url',
  'cookie',
  'geist',
  'next/dist/client',
  'next/dist/shared/lib',
];

const config: Config = {
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
  // E2E（Playwright）と Storybook のテスト（Vitest）は別のランナーで動かす
  testMatch: ['<rootDir>/src/**/*.test.{ts,tsx}'],
  moduleNameMapper: { '^@/(.*)$': '<rootDir>/src/$1' },
};

// next/jest は「node_modules は変換しない」というルールを先頭に足すため、生成後の設定を上書きする
export default async function jestConfig(): Promise<Config> {
  const generated = await createJestConfig(config)();
  return {
    ...generated,
    transformIgnorePatterns: [`/node_modules/(?!(${transformedPackages.join('|')})/)`, '^.+\\.module\\.(css|sass|scss)$'],
  };
}
