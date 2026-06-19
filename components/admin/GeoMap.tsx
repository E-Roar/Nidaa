'use client';

import { useStore } from '@/lib/data/store';
import { useLang } from '@/lib/i18n/context';
import { useMemo, useState, useCallback } from 'react';
import DeckGL from '@deck.gl/react';
import { HexagonLayer, HeatmapLayer, ScreenGridLayer } from '@deck.gl/aggregation-layers';
import { ScatterplotLayer } from '@deck.gl/layers';
import Map from 'react-map-gl/maplibre';
import 'maplibre-gl/dist/maplibre-gl.css';
import { Layers, X, Filter } from 'lucide-react';
import { Category, Complaint } from '@/lib/data/types';
import Link from 'next/link';

const ALL_CATEGORIES: Category[] = [
  'voirie', 'eau', 'electricite', 'assainissement', 'eclairage', 'espaces_verts', 'autre',
];

const INITIAL_VIEW_STATE = {
  longitude: -4.0120,
  latitude: 31.0915,
  zoom: 11,
  pitch: 45,
  bearing: 0,
};

type ViewMode = 'points' | 'heatmap' | 'hex3d' | 'grid';

const MODE_ICONS: Record<ViewMode, string> = {
  points: '●',
  heatmap: '🔥',
  hex3d: '📊',
  grid: '▦',
};

const MODE_LABELS: Record<ViewMode, string> = {
  points: 'Points',
  heatmap: 'Heatmap',
  hex3d: '3D Hex',
  grid: 'Grille',
};

const CATEGORY_COLORS: Record<string, [number, number, number]> = {
  voirie: [245, 158, 11],
  eau: [59, 130, 246],
  electricite: [250, 204, 21],
  assainissement: [34, 197, 94],
  eclairage: [168, 85, 247],
  espaces_verts: [20, 184, 166],
  autre: [148, 163, 184],
};

const HEATMAP_COLOR_RANGE: [number, number, number][] = [
  [15, 23, 42],
  [20, 90, 110],
  [13, 148, 136],
  [52, 211, 153],
  [167, 243, 208],
  [252, 243, 164],
  [251, 191, 36],
  [245, 128, 42],
  [239, 68, 68],
  [185, 28, 28],
];

const HEX_COLOR_RANGE: [number, number, number][] = [
  [15, 23, 42],
  [20, 90, 110],
  [13, 148, 136],
  [52, 211, 153],
  [167, 243, 208],
  [252, 243, 164],
  [251, 191, 36],
  [245, 128, 42],
  [239, 68, 68],
  [185, 28, 28],
];

export default function GeoMap() {
  const complaints = useStore((state) => state.complaints);
  const { t } = useLang();
  const [viewMode, setViewMode] = useState<ViewMode>('points');
  const [activeFilter, setActiveFilter] = useState<Category | 'all'>('all');
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null);

  const filtered = useMemo(() => {
    if (activeFilter === 'all') return complaints;
    return complaints.filter((c) => c.category === activeFilter);
  }, [complaints, activeFilter]);

  const data = useMemo(
    () =>
      filtered.map((c) => ({
        position: [c.location.lng, c.location.lat] as [number, number],
        weight: c.priority === 'urgent' ? 3 : c.priority === 'normal' ? 2 : 1,
        priority: c.priority,
        category: c.category,
        complaint: c,
      })),
    [filtered],
  );

  const layerProps = useMemo(() => ({
    data,
    pickable: true,
    getPosition: (d: any) => d.position,
  }), [data]);

  const layers = useMemo(() => {
    const result: any[] = [];

    // Always show scatterplot
    result.push(new ScatterplotLayer({
      id: 'scatter',
      ...layerProps,
      opacity: 0.9,
      stroked: true,
      filled: true,
      radiusScale: 100,
      radiusMinPixels: viewMode === 'points' ? 14 : 6,
      radiusMaxPixels: viewMode === 'points' ? 30 : 12,
      lineWidthMinPixels: viewMode === 'points' ? 3 : 1,
      getFillColor: (d: any) => {
        if (viewMode === 'points') return CATEGORY_COLORS[d.category] || [148, 163, 184];
        return d.weight === 3 ? [245, 158, 11] : d.weight === 2 ? [59, 130, 246] : [100, 116, 139];
      },
      getLineColor: [255, 255, 255],
      onClick: (info: any) => {
        if (info.object?.complaint) setSelectedComplaint(info.object.complaint);
      },
    }));

    if (viewMode === 'heatmap') {
      result.push(new HeatmapLayer({
        id: 'heatmap',
        ...layerProps,
        aggregation: 'SUM',
        radiusPixels: 50,
        intensity: 1,
        threshold: 0.05,
        colorRange: HEATMAP_COLOR_RANGE,
        getWeight: (d: any) => d.weight,
      }));
    }

    if (viewMode === 'hex3d') {
      result.push(new HexagonLayer({
        id: 'hex3d',
        ...layerProps,
        extruded: true,
        radius: 600,
        elevationScale: 15,
        coverage: 0.9,
        getElevationWeight: (d: any) => d.weight,
        getColorWeight: (d: any) => d.weight,
        colorRange: HEX_COLOR_RANGE,
        material: {
          ambient: 0.3,
          diffuse: 0.6,
          shininess: 32,
          specularColor: [60, 200, 180],
        },
      }));
    }

    if (viewMode === 'grid') {
      result.push(new ScreenGridLayer({
        id: 'grid',
        ...layerProps,
        cellSizePixels: 40,
        aggregation: 'SUM',
        colorRange: HEX_COLOR_RANGE,
        getWeight: (d: any) => d.weight,
        gpuAggregation: true,
      }));
    }

    return result;
  }, [viewMode, layerProps]);

  const count = filtered.length;

  return (
    <div className="w-full h-full rounded-2xl overflow-hidden border border-white/10 relative bg-[#0f172a]">
      <DeckGL
        initialViewState={INITIAL_VIEW_STATE}
        controller={true}
        layers={layers}
        getTooltip={({ object }) =>
          object
            ? `${object.complaint?.originalText || ''}\n• ${t('map.weight')}: ${object.weight}`
            : null
        }
      >
        <Map mapStyle="https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json" />
      </DeckGL>

      {/* View mode selector */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10 flex gap-1 bg-slate-900/90 backdrop-blur border border-white/10 rounded-xl p-1">
        {(Object.keys(MODE_LABELS) as ViewMode[]).map((mode) => (
          <button
            key={mode}
            onClick={() => setViewMode(mode)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              viewMode === mode
                ? 'bg-teal-500 text-slate-950 shadow-lg shadow-teal-500/25'
                : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <span>{MODE_ICONS[mode]}</span>
            <span>{MODE_LABELS[mode]}</span>
          </button>
        ))}
      </div>

      {/* Category filter */}
      <div className="absolute top-20 left-4 z-10">
        <div className="flex items-center gap-2 mb-2">
          <Filter size={14} className="text-slate-400" />
          <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Filtre</span>
        </div>
        <div className="flex flex-wrap gap-1.5 max-w-[320px]">
          <button
            onClick={() => setActiveFilter('all')}
            className={`px-2.5 py-1 rounded-full text-xs font-bold transition-colors ${
              activeFilter === 'all'
                ? 'bg-teal-500 text-slate-950'
                : 'bg-slate-900/80 backdrop-blur border border-white/10 text-slate-400 hover:bg-white/10'
            }`}
          >
            Tous
          </button>
          {ALL_CATEGORIES.map((cat) => {
            const [r, g, b] = CATEGORY_COLORS[cat];
            return (
              <button
                key={cat}
                onClick={() => setActiveFilter(cat)}
                className={`px-2.5 py-1 rounded-full text-xs font-bold transition-colors flex items-center gap-1.5 ${
                  activeFilter === cat
                    ? 'text-slate-950'
                    : 'bg-slate-900/80 backdrop-blur border border-white/10 text-slate-400 hover:bg-white/10'
                }`}
                style={activeFilter === cat ? { backgroundColor: `rgb(${r},${g},${b})` } : undefined}
              >
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: `rgb(${r},${g},${b})` }}
                />
                {t(`cat.${cat}`)}
              </button>
            );
          })}
        </div>
      </div>

      {/* Count badge */}
      <div className="absolute bottom-6 left-6 bg-slate-900/80 backdrop-blur px-4 py-2 rounded-xl border border-white/10 z-10 text-sm text-slate-300">
        {count > 0
          ? `${count} signalement${count > 1 ? 's' : ''}`
          : t('map.noData')}
      </div>

      {/* Popup */}
      {selectedComplaint && (
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 w-80 bg-slate-900/95 backdrop-blur border border-white/10 rounded-2xl overflow-hidden shadow-2xl">
          <button
            onClick={() => setSelectedComplaint(null)}
            className="absolute top-3 right-3 z-10 p-1.5 bg-slate-950/80 rounded-full text-slate-400 hover:text-white transition-colors"
          >
            <X size={16} />
          </button>
          <img
            src={selectedComplaint.imageUrl || ''}
            alt=""
            className="w-full h-40 object-cover"
          />
          <div className="p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-mono text-sm text-teal-400">{selectedComplaint.id}</span>
              <span className={`px-2 py-0.5 rounded text-xs font-bold ${
                selectedComplaint.priority === 'urgent'
                  ? 'bg-amber-500/20 text-amber-400'
                  : selectedComplaint.priority === 'normal'
                    ? 'bg-blue-500/20 text-blue-400'
                    : 'bg-slate-500/20 text-slate-400'
              }`}>
                {t(`prio.${selectedComplaint.priority}Full`)}
              </span>
            </div>
            <p className="text-sm text-slate-300 line-clamp-2">{selectedComplaint.originalText}</p>
            <p className="text-xs text-slate-500">{selectedComplaint.location.address}</p>
            <Link
              href={`/complaints/${selectedComplaint.id}`}
              className="block w-full text-center py-2 rounded-lg bg-teal-500/20 text-teal-400 text-sm font-bold hover:bg-teal-500/30 transition-colors"
            >
              {t('comp.action')}
            </Link>
          </div>
        </div>
      )}

      {/* Legend */}
      <div className="absolute bottom-6 right-6 bg-slate-900/80 backdrop-blur p-4 rounded-xl border border-white/10 text-xs z-10 min-w-[140px]">
        <h4 className="font-bold mb-3 text-slate-300 uppercase tracking-wider text-[11px]">{t('map.legend')}</h4>
        {viewMode === 'points' ? (
          <>
            <div className="flex items-center gap-2 mb-1.5">
              <div className="w-3 h-3 rounded-sm shrink-0" style={{ backgroundColor: 'rgb(245,158,11)' }} />{' '}
              <span className="text-slate-400">Voirie</span>
            </div>
            <div className="flex items-center gap-2 mb-1.5">
              <div className="w-3 h-3 rounded-sm shrink-0" style={{ backgroundColor: 'rgb(59,130,246)' }} />{' '}
              <span className="text-slate-400">Eau</span>
            </div>
            <div className="flex items-center gap-2 mb-1.5">
              <div className="w-3 h-3 rounded-sm shrink-0" style={{ backgroundColor: 'rgb(250,204,21)' }} />{' '}
              <span className="text-slate-400">Électricité</span>
            </div>
            <div className="flex items-center gap-2 mb-1.5">
              <div className="w-3 h-3 rounded-sm shrink-0" style={{ backgroundColor: 'rgb(34,197,94)' }} />{' '}
              <span className="text-slate-400">Assainissement</span>
            </div>
            <div className="flex items-center gap-2 mb-1.5">
              <div className="w-3 h-3 rounded-sm shrink-0" style={{ backgroundColor: 'rgb(168,85,247)' }} />{' '}
              <span className="text-slate-400">Éclairage</span>
            </div>
            <div className="flex items-center gap-2 mb-1.5">
              <div className="w-3 h-3 rounded-sm shrink-0" style={{ backgroundColor: 'rgb(20,184,166)' }} />{' '}
              <span className="text-slate-400">Espaces Verts</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-sm shrink-0" style={{ backgroundColor: 'rgb(148,163,184)' }} />{' '}
              <span className="text-slate-400">Autre</span>
            </div>
          </>
        ) : viewMode === 'hex3d' ? (
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <div className="w-4 h-1 rounded" style={{ background: 'linear-gradient(90deg, #0f172a, #bb1c1c)' }} />
            </div>
            <span className="text-slate-500 text-[10px]">Faible → Élevé</span>
          </div>
        ) : viewMode === 'heatmap' ? (
          <div className="space-y-1">
            <div className="w-full h-4 rounded" style={{ background: 'linear-gradient(90deg, #0f172a, #148a88, #34d399, #fbbf24, #ef4444, #b91c1c)' }} />
            <span className="text-slate-500 text-[10px]">Densité: Faible → Élevée</span>
          </div>
        ) : (
          <div className="space-y-1">
            <div className="w-full h-4 rounded" style={{ background: 'linear-gradient(90deg, #0f172a, #0d9488, #34d399, #fcd34d, #f97316, #dc2626)' }} />
            <span className="text-slate-500 text-[10px]">Concentration en cellules</span>
          </div>
        )}
      </div>
    </div>
  );
}
