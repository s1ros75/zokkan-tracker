'use client';

import { createContext, type ReactNode, useContext } from 'react';

import { ZokkanDatabase } from './db';

const DatabaseContext = createContext<ZokkanDatabase | null>(null);

let defaultDatabase: ZokkanDatabase | null = null;

/** 画面で使うデータベース。Storybook ではストーリーごとに別のデータベースを渡す */
export function DatabaseProvider({ database, children }: { database: ZokkanDatabase; children: ReactNode }) {
  return <DatabaseContext.Provider value={database}>{children}</DatabaseContext.Provider>;
}

/** データベースを取り出す。Provider がなければアプリ共通のデータベースを使う（初めて使うときに作る） */
export function useDatabase(): ZokkanDatabase {
  const database = useContext(DatabaseContext);
  if (database) return database;
  defaultDatabase ??= new ZokkanDatabase();
  return defaultDatabase;
}
