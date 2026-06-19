'use client';

import { useState, useRef } from 'react';
import { Camera, X } from 'lucide-react';
import { Lang } from '@/lib/i18n/translations';
import { useLang } from '@/lib/i18n/context';

interface CameraButtonProps {
  onPhotoCaptured: (dataUrl: string | null) => void;
  lang?: Lang;
}

export function CameraButton({ onPhotoCaptured }: CameraButtonProps) {
  const { t } = useLang();
  const [preview, setPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleCapture = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setPreview(result);
        onPhotoCaptured(result);
      };
      reader.readAsDataURL(file);
    }
  };

  const clearPhoto = () => {
    setPreview(null);
    onPhotoCaptured(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <input
        type="file"
        accept="image/*"
        capture="environment"
        ref={fileInputRef}
        onChange={handleCapture}
        className="hidden"
      />

      {preview ? (
        <div className="relative group">
          <img
            src={preview}
            alt="Preview"
            className="w-20 h-20 rounded-2xl object-cover ring-2 ring-teal-500/50"
          />
          <button
            type="button"
            onClick={clearPhoto}
            className="absolute -top-2 -right-2 bg-slate-800 text-white rounded-full p-1 shadow-md hover:bg-red-500 transition-colors"
          >
            <X size={14} />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="w-20 h-20 rounded-2xl flex items-center justify-center bg-white/5 border border-white/10 hover:bg-white/10 transition-all text-slate-300 hover:text-teal-400"
        >
          <Camera size={32} />
        </button>
      )}

      <span className="text-xs uppercase tracking-wider font-semibold opacity-70">
        {preview ? t('cit.photoOk') : t('cit.photo')}
      </span>
    </div>
  );
}
