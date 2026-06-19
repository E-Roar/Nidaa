'use client';

import { useStore } from '@/lib/data/store';
import { StatsCards } from '@/components/admin/StatsCards';
import { ChartsSection } from '@/components/admin/ChartsSection';
import { useLang } from '@/lib/i18n/context';
import dynamic from 'next/dynamic';

const GeoMap = dynamic(() => import('@/components/admin/GeoMap'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-96 rounded-2xl bg-slate-900 border border-white/10 flex items-center justify-center">
      <div className="w-8 h-8 border-4 border-teal-500/30 border-t-teal-500 rounded-full animate-spin" />
    </div>
  ),
});

export default function DashboardPage() {
  const complaints = useStore((state) => state.complaints);
  const { t } = useLang();

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <header>
        <h2 className="text-3xl font-bold text-white">{t('dash.title')}</h2>
      </header>

      <StatsCards complaints={complaints} />

      <ChartsSection />

      <div className="mt-8">
        <h3 className="text-xl font-bold text-white mb-4">{t('dash.mapTitle')}</h3>
        <div className="h-96 w-full rounded-2xl overflow-hidden border border-white/10 relative z-0">
          <GeoMap />
        </div>
      </div>
    </div>
  );
}
