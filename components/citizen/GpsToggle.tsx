'use client';

import { useState } from 'react';
import { MapPin, MapPinOff } from 'lucide-react';
import { Location } from '@/lib/data/types';
import { useLang } from '@/lib/i18n/context';

interface GpsToggleProps {
  onLocationUpdate: (location: Location | null) => void;
  lang?: string;
}

export function GpsToggle({ onLocationUpdate }: GpsToggleProps) {
  const { t } = useLang();
  const [isLocating, setIsLocating] = useState(false);
  const [hasLocation, setHasLocation] = useState(false);

  const toggleGps = () => {
    if (hasLocation) {
      setHasLocation(false);
      onLocationUpdate(null);
      return;
    }

    if (!navigator.geolocation) {
      alert(t('cit.noGps'));
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setIsLocating(false);
        setHasLocation(true);
        onLocationUpdate({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
      },
      () => {
        setIsLocating(false);
        alert(t('cit.gpsError'));
      },
      { enableHighAccuracy: true },
    );
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <button
        type="button"
        onClick={toggleGps}
        disabled={isLocating}
        className={`w-20 h-20 rounded-2xl flex items-center justify-center transition-all ${
          hasLocation
            ? 'bg-teal-500/20 text-teal-400 border border-teal-500/50'
            : 'bg-white/5 border border-white/10 hover:bg-white/10 text-slate-300'
        } ${isLocating ? 'animate-pulse opacity-50' : ''}`}
      >
        {hasLocation ? <MapPin size={32} /> : <MapPinOff size={32} />}
      </button>

      <span className="text-xs uppercase tracking-wider font-semibold opacity-70">
        {isLocating ? t('cit.gpsSearching') : hasLocation ? t('cit.gpsActive') : t('cit.gps')}
      </span>
    </div>
  );
}
