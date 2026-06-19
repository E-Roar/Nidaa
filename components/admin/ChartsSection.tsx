'use client';

import { useStore } from '@/lib/data/store';
import { useLang } from '@/lib/i18n/context';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts';

const CATEGORY_KEYS: Record<string, string> = {
  voirie: 'cat.voirie',
  eau: 'cat.eau',
  electricite: 'cat.electricite',
  assainissement: 'cat.assainissement',
  eclairage: 'cat.eclairage',
  espaces_verts: 'cat.espaces_verts',
  autre: 'cat.autre',
};

const CATEGORY_COLORS = ['#14b8a6', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#10b981', '#64748b'];

const PRIORITY_COLORS = { urgent: '#f59e0b', normal: '#3b82f6', low: '#64748b' };
const PRIORITY_KEYS: Record<string, string> = { urgent: 'prio.urgentFull', normal: 'prio.normalFull', low: 'prio.lowFull' };

const STATUS_COLORS: Record<string, string> = {
  pending: '#f59e0b',
  processing: '#3b82f6',
  validated: '#10b981',
  rejected: '#ef4444',
  resolved: '#14b8a6',
};
const STATUS_KEYS: Record<string, string> = {
  pending: 'stat.pending',
  processing: 'stat.processing',
  validated: 'stat.validated',
  rejected: 'stat.rejected',
  resolved: 'stat.resolved',
};

export function ChartsSection() {
  const complaints = useStore((s) => s.complaints);
  const { t } = useLang();

  const categoryData = Object.entries(
    complaints.reduce<Record<string, number>>((acc, c) => {
      acc[c.category] = (acc[c.category] || 0) + 1;
      return acc;
    }, {}),
  ).map(([key, value], idx) => ({
    name: t(CATEGORY_KEYS[key] || key),
    value,
    fill: CATEGORY_COLORS[idx % CATEGORY_COLORS.length],
  }));

  const priorityData = (['urgent', 'normal', 'low'] as const).map((p) => ({
    name: t(PRIORITY_KEYS[p]),
    value: complaints.filter((c) => c.priority === p).length,
    fill: PRIORITY_COLORS[p],
  }));

  const statusData = Object.entries(
    complaints.reduce<Record<string, number>>((acc, c) => {
      acc[c.status] = (acc[c.status] || 0) + 1;
      return acc;
    }, {}),
  ).map(([key, value]) => ({
    name: t(STATUS_KEYS[key] || key),
    value,
    fill: STATUS_COLORS[key] || '#64748b',
  }));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
        <h3 className="text-lg font-bold text-white mb-2">{t('dash.statsByCat')}</h3>
        <div className="h-80" dir="ltr">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={categoryData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis type="number" tick={{ fill: '#94a3b8', fontSize: 12 }} />
              <YAxis type="category" dataKey="name" width={160} tick={{ fill: '#94a3b8', fontSize: 11 }} />
              <Tooltip
                contentStyle={{
                  background: '#0f172a',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '12px',
                  color: '#e2e8f0',
                }}
              />
              <Bar dataKey="value" radius={[0, 8, 8, 0]}>
                {categoryData.map((entry, i) => (
                  <Cell key={i} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
        <h3 className="text-lg font-bold text-white mb-2">{t('dash.priorityDist')}</h3>
        <div className="h-80" dir="ltr">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={priorityData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={4}
                dataKey="value"
                label={({ name, percent }) => `${((percent ?? 0) * 100).toFixed(0)}%`}
              >
                {priorityData.map((entry, i) => (
                  <Cell key={i} fill={entry.fill} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  background: '#0f172a',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '12px',
                  color: '#e2e8f0',
                }}
              />
              <Legend formatter={(value) => <span style={{ color: '#94a3b8' }}>{value}</span>} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
        <h3 className="text-lg font-bold text-white mb-2">{t('dash.statusBreak')}</h3>
        <div className="h-80" dir="ltr">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={statusData}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={90}
                paddingAngle={3}
                dataKey="value"
                label={({ name, percent }) => `${((percent ?? 0) * 100).toFixed(0)}%`}
              >
                {statusData.map((entry, i) => (
                  <Cell key={i} fill={entry.fill} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  background: '#0f172a',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '12px',
                  color: '#e2e8f0',
                }}
              />
              <Legend formatter={(value) => <span style={{ color: '#94a3b8' }}>{value}</span>} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white/5 border border-white/10 rounded-2xl p-6 relative overflow-hidden">
        <h3 className="text-lg font-bold text-white mb-2">{t('dash.mapOverview')}</h3>
        <div className="h-80 rounded-xl overflow-hidden">
          <LocationMiniMap complaints={complaints} />
        </div>
      </div>
    </div>
  );
}

function LocationMiniMap({
  complaints,
}: {
  complaints: { location: { lat: number; lng: number }; priority: string }[];
}) {
  const MERZOUGA_CENTER: [number, number] = [31.09, -4.01];

  const points = complaints.map((c) => ({
    lat: c.location.lat,
    lng: c.location.lng,
    weight: c.priority === 'urgent' ? 3 : c.priority === 'normal' ? 2 : 1,
  }));

  return (
    <svg viewBox="0 0 400 320" className="w-full h-full">
      <defs>
        <radialGradient id="merzGrad">
          <stop offset="0%" stopColor="rgba(20,184,166,0.15)" />
          <stop offset="100%" stopColor="rgba(20,184,166,0)" />
        </radialGradient>
      </defs>

      <rect width="400" height="320" fill="rgba(15,23,42,0.8)" rx="12" />

      {[0.25, 0.5, 0.75].map((i) => (
        <line key={`h${i}`} x1={0} y1={320 * i} x2={400} y2={320 * i} stroke="rgba(255,255,255,0.04)" strokeWidth={1} />
      ))}
      {[0.25, 0.5, 0.75].map((i) => (
        <line key={`v${i}`} x1={400 * i} y1={0} x2={400 * i} y2={320} stroke="rgba(255,255,255,0.04)" strokeWidth={1} />
      ))}

      <circle cx={200} cy={160} r={60} fill="url(#merzGrad)" />
      <circle cx={200} cy={160} r={3} fill="#14b8a6" opacity={0.5} />
      <text x={200} y={150} textAnchor="middle" fill="#14b8a6" fontSize={9} fontWeight={600}>
        Merzouga
      </text>

      {points.map((p, i) => {
        const dx = (p.lng - MERZOUGA_CENTER[1]) * 500;
        const dy = (MERZOUGA_CENTER[0] - p.lat) * 500;
        const x = 200 + dx;
        const y = 160 + dy;
        const r = p.weight * 4;
        const colors = ['#f59e0b', '#3b82f6', '#64748b'];

        return (
          <g key={i}>
            <circle cx={x} cy={y} r={r + 4} fill={colors[p.weight - 1]} opacity={0.2} />
            <circle cx={x} cy={y} r={r} fill={colors[p.weight - 1]} opacity={0.9} />
          </g>
        );
      })}

      <g transform="translate(12, 280)">
        <circle cx={0} cy={0} r={4} fill="#f59e0b" />
        <text x={10} y={4} fill="#94a3b8" fontSize={10}>Urgent</text>
        <circle cx={80} cy={0} r={4} fill="#3b82f6" />
        <text x={90} y={4} fill="#94a3b8" fontSize={10}>Normal</text>
        <circle cx={170} cy={0} r={4} fill="#64748b" />
        <text x={180} y={4} fill="#94a3b8" fontSize={10}>Faible</text>
      </g>
    </svg>
  );
}
