'use client';

import { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { Lang, FR, AR, t as translate } from './translations';

interface LangContextValue {
  lang: Lang;
  toggle: () => void;
  t: (key: string) => string;
  dir: 'ltr' | 'rtl';
}

const LangContext = createContext<LangContextValue>({
  lang: FR,
  toggle: () => {},
  t: (k: string) => k,
  dir: 'ltr',
});

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(FR);

  const toggle = useCallback(() => {
    setLang(prev => (prev === FR ? AR : FR));
  }, []);

  const value: LangContextValue = {
    lang,
    toggle,
    t: useCallback((key: string) => translate(key, lang), [lang]),
    dir: lang === AR ? 'rtl' : 'ltr',
  };

  return (
    <LangContext.Provider value={value}>
      {children}
    </LangContext.Provider>
  );
}

export function useLang() {
  return useContext(LangContext);
}
