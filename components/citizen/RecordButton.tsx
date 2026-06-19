'use client';

import { useState, useRef, useEffect } from 'react';
import { Mic, Square } from 'lucide-react';
import { Lang } from '@/lib/i18n/translations';
import { useLang } from '@/lib/i18n/context';

interface RecordButtonProps {
  onTranscription: (text: string) => void;
  lang?: Lang;
}

export function RecordButton({ onTranscription }: RecordButtonProps) {
  const { t } = useLang();
  const [isRecording, setIsRecording] = useState(false);
  const [interimText, setInterimText] = useState('');
  const [unsupported, setUnsupported] = useState<string | null>(null);
  const recognitionRef = useRef<any>(null);
  const onTranscriptionRef = useRef(onTranscription);
  onTranscriptionRef.current = onTranscription;

  useEffect(() => {
    const isLocalhost = location.hostname === 'localhost' || location.hostname === '127.0.0.1';
    if (!window.isSecureContext && !isLocalhost) {
      setUnsupported('https');
      return;
    }
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setUnsupported('nosupport');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'ar-MA';

    recognition.onresult = (event: any) => {
      let finalTranscript = '';
      let interimTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        } else {
          interimTranscript += event.results[i][0].transcript;
        }
      }

      setInterimText(interimTranscript);
      if (finalTranscript) {
        onTranscriptionRef.current(finalTranscript);
      }
    };

    recognition.onerror = () => {
      setIsRecording(false);
    };

    recognition.onend = () => {
      setIsRecording(false);
    };

    recognitionRef.current = recognition;

    return () => {
      recognition.abort();
    };
  }, []);

  const toggleRecording = () => {
    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
      setInterimText('');
    } else {
      setInterimText('');
      recognitionRef.current?.start();
      setIsRecording(true);
    }
  };

  return (
    <div className="flex flex-col items-center gap-4">
      {isRecording && interimText && (
        <div className="text-sm text-teal-400 min-h-[20px] text-center font-arabic animate-pulse">
          {interimText}
        </div>
      )}

      {unsupported ? (
        <div className="w-20 h-20 rounded-full flex items-center justify-center bg-slate-800 text-slate-500 cursor-not-allowed shadow-lg relative group">
          <Mic size={32} />
          <div className="absolute bottom-full mb-2 w-40 bg-slate-900 border border-white/10 rounded-lg p-2 text-[10px] text-slate-400 text-center hidden group-hover:block">
            {unsupported === 'https'
              ? 'Micro : accès local (localhost) ou HTTPS requis'
              : 'Reconnaissance vocale non disponible'}
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={toggleRecording}
          className={`w-20 h-20 rounded-full flex items-center justify-center transition-all duration-300 shadow-lg ${
            isRecording
              ? 'bg-red-500/20 text-red-500 ring-4 ring-red-500/50 animate-pulse'
              : 'bg-teal-500 text-slate-950 hover:bg-teal-400'
          }`}
        >
          {isRecording ? <Square size={32} /> : <Mic size={32} />}
        </button>
      )}

      <span className="text-xs uppercase tracking-wider font-semibold opacity-70">
        {unsupported
          ? 'Micro'
          : isRecording
            ? t('cit.stop')
            : t('cit.record')}
      </span>
    </div>
  );
}
