'use client';

import { useStore } from '@/lib/data/store';
import { useParams, useRouter } from 'next/navigation';
import { useLang } from '@/lib/i18n/context';
import { ChevronRight, ShieldAlert, MapPin, Calendar, CheckCircle } from 'lucide-react';
import Link from 'next/link';

export default function ComplaintDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const { t, dir } = useLang();

  const complaint = useStore((state) => state.complaints.find((c) => c.id === id));
  const updateStatus = useStore((state) => state.updateComplaintStatus);

  if (!complaint) {
    return <div className="p-8 text-center text-slate-400">{t('det.notFound')}</div>;
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      <Link
        href="/complaints"
        className="inline-flex items-center gap-2 text-teal-400 hover:text-teal-300 transition-colors"
      >
        <ChevronRight size={16} className={dir === 'rtl' ? 'rotate-180' : ''} />
        {t('comp.back')}
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-slate-900 border border-white/10 rounded-2xl overflow-hidden">
            {complaint.imageUrl ? (
              <img src={complaint.imageUrl} alt="Complaint" className="w-full h-80 object-cover" />
            ) : (
              <div className="w-full h-40 bg-slate-800 flex items-center justify-center text-slate-500">
                {t('det.noPhoto')}
              </div>
            )}

            <div className="p-6 space-y-6">
              <div>
                <h3 className="text-sm text-slate-400 mb-2">{t('det.original')}</h3>
                <p className="text-xl leading-relaxed text-white bg-white/5 p-4 rounded-xl border border-white/5">
                  {complaint.originalText}
                </p>
              </div>

              {complaint.translatedText && (
                <div>
                  <h3 className="text-sm text-slate-400 mb-2">{t('det.translation')}</h3>
                  <p className="text-lg leading-relaxed text-slate-300 bg-teal-500/5 p-4 rounded-xl border border-teal-500/10">
                    {complaint.translatedText}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-slate-900 border border-white/10 rounded-2xl p-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 blur-[50px] rounded-full pointer-events-none" />
            <h3 className="text-lg font-bold flex items-center gap-2 mb-4">
              <ShieldAlert className="text-amber-400" />
              {t('det.aiAnalysis')}
            </h3>

            <div className="space-y-4 text-sm">
              <div className="flex justify-between items-center border-b border-white/5 pb-2">
                <span className="text-slate-400">{t('det.fraudScore')}</span>
                <span className="font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded">
                  {(complaint.fraudScore * 100).toFixed(1)}% ({t('det.safe')})
                </span>
              </div>
              <div className="flex justify-between items-center border-b border-white/5 pb-2">
                <span className="text-slate-400">{t('det.relevance')}</span>
                <span className="font-mono text-teal-400">{(complaint.relevanceScore * 100).toFixed(1)}%</span>
              </div>
              <div>
                <span className="text-slate-400 block mb-2">{t('det.entities')}</span>
                <div className="flex flex-wrap gap-2">
                  {complaint.extractedEntities.map((entity, i) => (
                    <span key={i} className="bg-white/10 px-2 py-1 rounded text-xs text-slate-300">
                      {entity}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="bg-slate-900 border border-white/10 rounded-2xl p-6 space-y-4 text-sm">
            <div className="flex items-center gap-3 text-slate-300">
              <Calendar className="text-teal-500 shrink-0" size={18} />
              <span>{new Date(complaint.createdAt).toLocaleString('fr-FR')}</span>
            </div>
            <div className="flex items-center gap-3 text-slate-300">
              <MapPin className="text-teal-500 shrink-0" size={18} />
              <span>
                {complaint.location.address ||
                  `${complaint.location.lat.toFixed(4)}, ${complaint.location.lng.toFixed(4)}`}
              </span>
            </div>
            <div className="pt-4 mt-4 border-t border-white/5">
              <p className="text-slate-500 mb-2">{t('det.sensors')}</p>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="bg-white/5 p-2 rounded">
                  {t('det.network')}: {complaint.sensorData.networkType}
                </div>
                <div className="bg-white/5 p-2 rounded">
                  {t('det.battery')}: {complaint.sensorData.batteryLevel}%
                </div>
              </div>
            </div>
          </div>

          <div className="bg-slate-900 border border-white/10 rounded-2xl p-6">
            <button
              onClick={() => {
                updateStatus(complaint.id, 'validated');
                router.push('/complaints');
              }}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-500 text-slate-950 font-bold flex items-center justify-center gap-2 hover:opacity-90 transition-opacity"
            >
              <CheckCircle size={18} />
              {t('det.validate')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
