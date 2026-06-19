'use client';

import { useLang } from '@/lib/i18n/context';

export default function CitizenLayout({ children }: { children: React.ReactNode }) {
  const { t, lang, toggle, dir } = useLang();

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col relative overflow-hidden" dir={dir}>
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-teal-500/20 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-emerald-500/20 blur-[120px] rounded-full pointer-events-none" />
      
      <header className="pt-12 pb-6 px-6 text-center z-10 relative">
        <div className="absolute top-4 left-4">
          <button
            onClick={toggle}
            className="text-xs bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-full text-white transition-colors"
          >
            {t('lang.switch')}
          </button>
        </div>
        <h1 className="text-3xl font-bold bg-gradient-to-r from-teal-400 to-emerald-400 bg-clip-text text-transparent">
          {t('cit.title')}
        </h1>
        <p className="text-slate-400 mt-2 font-arabic text-sm">
          {t('cit.subtitle')}
        </p>
        <div className="absolute top-4 right-4">
          <a href="/dashboard" className="text-xs bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-full text-white transition-colors">
            {t('cit.adminAccess')} &rarr;
          </a>
        </div>
      </header>
      
      <main className="flex-1 flex flex-col p-6 z-10">
        {children}
      </main>
    </div>
  );
}
