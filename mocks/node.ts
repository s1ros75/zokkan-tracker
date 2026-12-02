import { setupServer } from 'msw/node';

import { handlers } from './handlers';
import { ndlHandlers } from './ndl-handlers';

/** Node.js（Jest のテスト、Playwright 実行時の Next.js サーバー）で使う MSW サーバー */
export const server = setupServer(...handlers, ...ndlHandlers);
