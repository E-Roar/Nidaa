'use client';

import { Complaint } from '@/lib/data/types';
import { AlertCircle, CheckCircle2, Clock, Inbox } from 'lucide-react';
import { useLang } from '@/lib/i18n/context';

interface StatsCardsProps {
  complaints: Complaint[];
}

export function StatsCards({ complaints }: StatsCardsProps) {
  const { t } = useLang();
  const total = complaints.length;
  const urgent = complaints.filter((c) => c.priority === 'urgent').length;
  const pending = complaints.filter((c) => c.status === 'pending' || c.status === 'processing').length;
  const resolved = complaints.filter((c) => c.status === 'resolved').length;

  const cards = [
    { value: total, icon: Inbox, color: 'text-blue-400', bg: 'bg-blue-400/10 border-blue-400/20', titleKey: 'dash.total' },
    { value: urgent, icon: AlertCircle, color: 'text-amber-400', bg: 'bg-amber-400/10 border-amber-400/20', titleKey: 'dash.urgent' },
    { value: pending, icon: Clock, color: 'text-teal-400', bg: 'bg-teal-400/10 border-teal-400/20', titleKey: 'dash.inProgress' },
    { value: resolved, icon: CheckCircle2, color: 'text-emerald-400', bg: 'bg-emerald-400/10 border-emerald-400/20', titleKey: 'dash.resolved' },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
      {cards.map((card, i) => {
        const Icon = card.icon;
        return (
          <div key={i} className={`p-6 rounded-2xl border bg-white/5 flex items-center justify-between ${card.bg}`}>
            <div>
              <p className="text-slate-400 text-sm font-semibold mb-1">{t(card.titleKey)}</p>
              <p className="text-3xl font-bold text-white">{card.value}</p>
            </div>
            <div className={`p-4 rounded-full bg-white/5 ${card.color}`}>
              <Icon size={32} />
            </div>
          </div>
        );
      })}
    </div>
  );
}
