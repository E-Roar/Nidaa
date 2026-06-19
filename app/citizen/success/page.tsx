'use client';

import Link from 'next/link';
import { CheckCircle2, ChevronLeft } from 'lucide-react';
import { useLang } from '@/lib/i18n/context';

export default function SuccessPage() {
  const { t } = useLang();

  return (
    <div className="flex-1 flex flex-col items-center justify-center text-center gap-8">
      <div className="relative">
        <div className="absolute inset-0 bg-emerald-500/30 blur-2xl rounded-full animate-pulse" />
        <CheckCircle2 size={100} className="text-emerald-400 relative z-10" />
      </div>

      <div>
        <h2 className="text-3xl font-bold text-white mb-4">{t('succ.title')}</h2>
      </div>

      <p className="text-slate-400 max-w-xs">{t('succ.subtitle')}</p>

      <Link
        href="/citizen"
        className="mt-8 px-8 py-4 rounded-full bg-white/10 hover:bg-white/20 transition-colors flex items-center gap-2 text-white font-medium"
      >
        <ChevronLeft size={20} />
        {t('succ.newReport')}
      </Link>
    </div>
  );
}
