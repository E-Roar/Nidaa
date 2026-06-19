'use client';

import { useStore } from '@/lib/data/store';
import { useLang } from '@/lib/i18n/context';
import Link from 'next/link';
import { Eye, MapPin, AlertCircle, Clock, CheckCircle2 } from 'lucide-react';

export default function ComplaintsPage() {
  const complaints = useStore((state) => state.complaints);
  const { t } = useLang();

  const getPriorityBadge = (priority: string) => {
    const key = `prio.${priority}Full`;
    const cls =
      priority === 'urgent'
        ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
        : priority === 'normal'
          ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
          : 'bg-slate-500/20 text-slate-400 border border-slate-500/30';
    return (
      <span className={`px-2 py-1 rounded text-xs font-bold ${cls}`}>
        {t(key)}
      </span>
    );
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return <AlertCircle className="text-amber-500" size={18} />;
      case 'processing': return <Clock className="text-blue-500" size={18} />;
      case 'validated': return <CheckCircle2 className="text-emerald-500" size={18} />;
      case 'resolved': return <CheckCircle2 className="text-teal-500" size={18} />;
      default: return null;
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-white">{t('comp.title')}</h2>
        </div>
      </header>

      <div className="bg-slate-900 border border-white/10 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-800/50 text-slate-400 text-sm font-semibold border-b border-white/10">
              <tr>
                <th className="p-4 text-center">{t('comp.image')}</th>
                <th className="p-4">{t('comp.id')}</th>
                <th className="p-4">{t('comp.priority')}</th>
                <th className="p-4">{t('comp.category')}</th>
                <th className="p-4">{t('comp.location')}</th>
                <th className="p-4">{t('comp.status')}</th>
                <th className="p-4">{t('comp.date')}</th>
                <th className="p-4 text-center">{t('comp.action')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {complaints.map((complaint) => (
                <tr key={complaint.id} className="hover:bg-white/5 transition-colors">
                  <td className="p-2 text-center">
                    {complaint.imageUrl ? (
                      <img src={complaint.imageUrl} alt="" className="w-12 h-12 rounded-lg object-cover border border-white/10" />
                    ) : (
                      <div className="w-12 h-12 rounded-lg bg-slate-800 mx-auto" />
                    )}
                  </td>
                  <td className="p-4 font-mono text-sm text-slate-300">{complaint.id}</td>
                  <td className="p-4">{getPriorityBadge(complaint.priority)}</td>
                  <td className="p-4">
                    <span className="capitalize text-slate-300">{t(`cat.${complaint.category}`)}</span>
                  </td>
                  <td className="p-4 text-slate-300 text-sm">
                    <div className="flex items-center gap-2">
                      <span>{complaint.location.address || 'Merzouga'}</span>
                      <MapPin size={14} className="text-teal-500 shrink-0" />
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      <span className="text-sm capitalize text-slate-300">{t(`stat.${complaint.status}`)}</span>
                      {getStatusIcon(complaint.status)}
                    </div>
                  </td>
                  <td className="p-4 text-sm text-slate-400">
                    {new Date(complaint.createdAt).toLocaleDateString('fr-FR')}
                  </td>
                  <td className="p-4 text-center">
                    <Link
                      href={`/complaints/${complaint.id}`}
                      className="inline-flex items-center justify-center p-2 rounded-lg bg-white/5 hover:bg-teal-500/20 text-slate-300 hover:text-teal-400 transition-colors"
                    >
                      <Eye size={18} />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
