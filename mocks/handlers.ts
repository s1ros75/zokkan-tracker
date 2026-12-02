import type { RequestHandler } from 'msw';

/**
 * Storybook・Jest・Playwright で共用する MSW のハンドラー。
 * 書誌 API（NDLサーチ）と BFF（GraphQL）のモックをここに足していく。
 */
export const handlers: RequestHandler[] = [];
