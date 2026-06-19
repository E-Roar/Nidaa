'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { RecordButton } from './RecordButton';
import { CameraButton } from './CameraButton';
import { GpsToggle } from './GpsToggle';
import { useStore } from '@/lib/data/store';
import { Location } from '@/lib/data/types';
import { useLang } from '@/lib/i18n/context';
import { Send } from 'lucide-react';

export function SubmitForm() {
  const router = useRouter();
  const { t, lang } = useLang();
  const addComplaint = useStore((state) => state.addComplaint);
  
  const [text, setText] = useState('');
  const [photo, setPhoto] = useState<string | null>(null);
  const [location, setLocation] = useState<Location | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text && !photo) {
      alert(t('cit.noContent'));
      return;
    }

    setIsSubmitting(true);

    const finalLocation = location || { lat: 31.09, lng: -4.01, address: 'Merzouga (Position approximative)' };

    setTimeout(() => {
      addComplaint({
        originalText: text || 'Signalement par photo',
        imageUrl: photo || undefined,
        location: finalLocation,
        category: 'autre',
        priority: 'normal',
        status: 'pending',
        fraudScore: 0,
        relevanceScore: 1,
        extractedEntities: [],
        sensorData: {
          networkType: typeof navigator !== 'undefined' && (navigator as any).connection?.effectiveType
            ? (navigator as any).connection.effectiveType
            : 'unknown',
          batteryLevel: 100,
          timestamp: new Date().toISOString(),
        },
      });

      router.push('/citizen/success');
    }, 500);
  };

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-md mx-auto flex flex-col items-center gap-12">
      <div className="w-full">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={t('cit.placeholder')}
          dir="auto"
          className="w-full h-32 p-4 bg-white/5 border border-white/10 rounded-3xl text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-teal-500 resize-none font-arabic text-lg"
        />
      </div>

      <div className="flex justify-between w-full px-4">
        <RecordButton
          lang={lang}
          onTranscription={(newText) => setText(prev => prev ? prev + ' ' + newText : newText)}
        />
        <CameraButton lang={lang} onPhotoCaptured={setPhoto} />
        <GpsToggle lang={lang} onLocationUpdate={setLocation} />
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full py-5 rounded-full bg-gradient-to-r from-teal-500 to-emerald-500 text-slate-950 font-bold text-xl flex items-center justify-center gap-3 shadow-lg shadow-teal-500/25 hover:scale-[1.02] transition-transform disabled:opacity-50 disabled:hover:scale-100"
      >
        {isSubmitting ? (
          <div className="w-6 h-6 border-4 border-slate-950/30 border-t-slate-950 rounded-full animate-spin" />
        ) : (
          <>
            <Send size={24} />
            <span>{t('cit.send')}</span>
          </>
        )}
      </button>
    </form>
  );
}
