'use client';

import { ApolloProvider } from '@apollo/client/react';
import { type ReactNode, useState } from 'react';

import { makeApolloClient } from '@/lib/apollo';

export function Providers({ children }: { children: ReactNode }) {
  // 画面を開いている間は同じクライアント（とキャッシュ）を使い続ける
  const [client] = useState(makeApolloClient);
  return <ApolloProvider client={client}>{children}</ApolloProvider>;
}
