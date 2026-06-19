'use client';

import { Sidebar } from '@/components/admin/Sidebar';
import { AgentPanel } from '@/components/admin/AgentPanel';
import { useLang } from '@/lib/i18n/context';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { t, lang, toggle, dir } = useLang();

  return (
      <div id="nidaa-root"
        dir={dir}
        className={`min-h-screen bg-slate-950 flex text-slate-50 overflow-hidden ${lang === 'ar' ? 'font-arabic' : 'font-sans'}`}
        suppressHydrationWarning
      >
      <Sidebar />
      <main className="flex-1 flex flex-col h-screen overflow-hidden relative">
        <div className="absolute top-[-20%] right-[-10%] w-[60%] h-[60%] bg-teal-500/10 blur-[150px] rounded-full pointer-events-none" />

        <header className="h-16 border-b border-white/10 flex items-center justify-between px-8 bg-slate-900/50 backdrop-blur-md z-10">
          <div className="flex items-center gap-4 text-slate-300">
            <span className="text-sm font-semibold text-teal-400 bg-teal-500/10 px-3 py-1 rounded-full border border-teal-500/20">
              {t('dash.online')}
            </span>
            <span className="text-sm text-slate-400">{t('dash.province')}</span>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={toggle}
              className="text-xs bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-full text-white transition-colors"
            >
              {t('lang.switch')}
            </button>
            <div className="w-8 h-8 rounded-full bg-teal-500 flex items-center justify-center text-slate-900 font-bold">
              {lang === 'ar' ? 'أ' : 'A'}
            </div>
            <span className="font-medium">{t('dash.admin')}</span>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-8 z-10 relative">
          {children}
        </div>
      </main>

      <AgentPanel />
    </div>
  );
}
