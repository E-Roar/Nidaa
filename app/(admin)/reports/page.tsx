'use client';

import { useStore } from '@/lib/data/store';
import { useLang } from '@/lib/i18n/context';
import { Folder, FileText, Download, Plus } from 'lucide-react';

export default function ReportsPage() {
  const folders = useStore((state) => state.folders);
  const { t } = useLang();

  return (
    <div className="space-y-6 h-full flex flex-col">
      <header className="flex justify-between items-center shrink-0">
        <div>
          <h2 className="text-2xl font-bold text-white">{t('rep.title')}</h2>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1 min-h-[60vh]">
        <div className="bg-slate-900 border border-white/10 rounded-2xl p-6 flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold">{t('rep.folders')}</h3>
            <button className="p-2 bg-white/5 hover:bg-white/10 rounded-full text-slate-300 transition-colors">
              <Plus size={18} />
            </button>
          </div>

          <div className="space-y-2 flex-1 overflow-y-auto">
            {folders.map((folder) => (
              <div
                key={folder.id}
                className="flex items-center justify-between p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-colors cursor-pointer border border-transparent hover:border-white/10"
              >
                <div className="flex items-center gap-3">
                  <Folder className="text-slate-400 shrink-0" size={20} />
                  <span className="font-semibold text-slate-200">{folder.name}</span>
                </div>
                <div className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: folder.color || '#94a3b8' }} />
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-2 bg-slate-900 border border-white/10 rounded-2xl p-6 flex flex-col">
          <h3 className="text-lg font-bold mb-6">{t('rep.generate')}</h3>

          <div className="grid grid-cols-2 gap-6 mb-8" dir="ltr">
            <div>
              <label className="block text-sm text-slate-400 mb-2">{t('rep.period')}</label>
              <select className="w-full bg-slate-800 border border-white/10 rounded-lg p-3 text-white outline-none focus:border-teal-500">
                <option>{t('rep.week')}</option>
                <option>{t('rep.month')}</option>
                <option>{t('rep.year')}</option>
              </select>
            </div>
            <div>
              <label className="block text-sm text-slate-400 mb-2">{t('rep.category')}</label>
              <select className="w-full bg-slate-800 border border-white/10 rounded-lg p-3 text-white outline-none focus:border-teal-500">
                <option>{t('rep.allCats')}</option>
                <option>{t('cat.voirie')}</option>
                <option>{t('cat.eau')}</option>
                <option>{t('cat.electricite')}</option>
              </select>
            </div>
          </div>

          <div className="flex-1 border-2 border-dashed border-white/10 rounded-xl flex flex-col items-center justify-center text-slate-500 bg-slate-800/20">
            <FileText size={48} className="mb-4 opacity-50" />
            <p className="mb-2">{t('rep.pdfPreview')}</p>
            <p className="text-sm">{t('rep.pdfHint')}</p>
          </div>

          <div className="mt-6 flex justify-end">
            <button className="flex items-center gap-2 bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold px-6 py-3 rounded-xl transition-colors">
              <Download size={20} />
              {t('rep.download')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
