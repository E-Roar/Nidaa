'use client';

import { useLang } from '@/lib/i18n/context';
import dynamic from 'next/dynamic';

const KnowledgeGraph = dynamic(() => import('@/components/admin/KnowledgeGraph'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[80vh] rounded-2xl bg-slate-900 border border-white/10 flex items-center justify-center">
      <div className="w-10 h-10 border-4 border-teal-500/30 border-t-teal-500 rounded-full animate-spin" />
    </div>
  ),
});

export default function KnowledgeGraphPage() {
  const { t } = useLang();

  return (
    <div className="space-y-6 h-full flex flex-col">
      <header className="flex justify-between items-center shrink-0">
        <div>
          <h2 className="text-2xl font-bold text-white">{t('kg.title')}</h2>
        </div>
      </header>

      <div className="flex-1 min-h-[70vh]">
        <KnowledgeGraph />
      </div>
    </div>
  );
}
