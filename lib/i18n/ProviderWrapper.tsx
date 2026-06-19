'use client';

import { ReactNode } from 'react';
import { LangProvider } from './context';

export function ProviderWrapper({ children }: { children: ReactNode }) {
  return <LangProvider>{children}</LangProvider>;
}
