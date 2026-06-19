'use client';

import { useStore } from '@/lib/data/store';
import { useMemo, useState, useCallback, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useLang } from '@/lib/i18n/context';
import { Category, Priority, Status } from '@/lib/data/types';
import dynamic from 'next/dynamic';
import { Filter } from 'lucide-react';

const ForceGraph2D = dynamic(() => import('react-force-graph-2d'), { ssr: false });

const IMAGE_CACHE = new Map<string, HTMLImageElement>();

function preloadImages(urls: string[]) {
  urls.forEach((url) => {
    if (!IMAGE_CACHE.has(url)) {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => IMAGE_CACHE.set(url, img);
      img.onerror = () => IMAGE_CACHE.set(url, img);
      img.src = url;
    }
  });
}

const NODE_RADIUS = 8;
const COMPLAINT_RADIUS = 18;

type NodeGroup = 'complaint' | 'category' | 'status' | 'location';

export default function KnowledgeGraph() {
  const complaints = useStore((state) => state.complaints);
  const router = useRouter();
  const { t } = useLang();
  const fgRef = useRef<any>(null);
  const [dimensions, setDimensions] = useState({ width: 800, height: 600 });
  const [hoveredNode, setHoveredNode] = useState<any>(null);
  const [catFilter, setCatFilter] = useState<Category | 'all'>('all');
  const [prioFilter, setPrioFilter] = useState<Priority | 'all'>('all');
  const [statFilter, setStatFilter] = useState<Status | 'all'>('all');

  const filteredComplaints = useMemo(() => {
    return complaints.filter((c) => {
      if (catFilter !== 'all' && c.category !== catFilter) return false;
      if (prioFilter !== 'all' && c.priority !== prioFilter) return false;
      if (statFilter !== 'all' && c.status !== statFilter) return false;
      return true;
    });
  }, [complaints, catFilter, prioFilter, statFilter]);

  useEffect(() => {
    const urls = filteredComplaints.map((c) => c.imageUrl).filter(Boolean) as string[];
    preloadImages(urls);
  }, [filteredComplaints]);

  const containerRef = useCallback((node: HTMLDivElement) => {
    if (node !== null) {
      setDimensions({
        width: node.getBoundingClientRect().width,
        height: node.getBoundingClientRect().height,
      });
      const resizeObserver = new ResizeObserver((entries) => {
        for (const entry of entries) {
          setDimensions({
            width: entry.contentRect.width,
            height: entry.contentRect.height,
          });
        }
      });
      resizeObserver.observe(node);
    }
  }, []);

  const graphData = useMemo(() => {
    const nodes: any[] = [];
    const links: any[] = [];

    const categories = new Set<string>();
    const statuses = new Set<string>();
    const locations = new Set<string>();

    filteredComplaints.forEach((c) => {
      nodes.push({
        id: c.id,
        name: c.id,
        group: 'complaint' as NodeGroup,
        val: 6,
        color: '#f59e0b',
        complaint: c,
      });

      if (!categories.has(c.category)) {
        categories.add(c.category);
        nodes.push({
          id: `cat_${c.category}`,
          name: t(`cat.${c.category}`),
          group: 'category' as NodeGroup,
          val: 10,
          color: '#3b82f6',
        });
      }
      links.push({ source: c.id, target: `cat_${c.category}`, name: t('kg.category') });

      if (!statuses.has(c.status)) {
        statuses.add(c.status);
        nodes.push({
          id: `stat_${c.status}`,
          name: t(`stat.${c.status}`),
          group: 'status' as NodeGroup,
          val: 10,
          color: '#10b981',
        });
      }
      links.push({ source: c.id, target: `stat_${c.status}`, name: t('kg.status') });

      const locName = c.location.address || 'Merzouga (Général)';
      if (!locations.has(locName)) {
        locations.add(locName);
        nodes.push({
          id: `loc_${locName}`,
          name: locName,
          group: 'location' as NodeGroup,
          val: 10,
          color: '#8b5cf6',
        });
      }
      links.push({ source: c.id, target: `loc_${locName}`, name: t('kg.location') });
    });

    return { nodes, links };
  }, [filteredComplaints, t]);

  const handleNodeClick = useCallback(
    (node: any) => {
      if (node.group === 'complaint') {
        router.push(`/complaints/${node.id}`);
      } else {
        fgRef.current?.centerAt(node.x, node.y, 1000);
        fgRef.current?.zoom(4, 2000);
      }
    },
    [router],
  );

  return (
    <div
      ref={containerRef}
      className="w-full h-full rounded-2xl overflow-hidden border border-white/10 relative bg-slate-950"
    >
      <ForceGraph2D
        ref={fgRef}
        width={dimensions.width}
        height={dimensions.height}
        graphData={graphData}
        nodeLabel=""
        nodeColor="color"
        nodeRelSize={6}
        linkDirectionalParticles={2}
        linkDirectionalParticleSpeed={0.01}
        linkColor={() => 'rgba(255,255,255,0.15)'}
        linkWidth={() => 1.5}
        linkCanvasObjectMode={() => 'after'}
        linkCanvasObject={(link: any, ctx, globalScale) => {
          const MAX_FONT_SIZE = 5;
          const LABEL_NODE_MARGIN = 12;

          const start = link.source;
          const end = link.target;

          if (typeof start !== 'object' || typeof end !== 'object') return;

          const textPos = Object.assign(
            {},
            ...(['x', 'y'] as const).map((c) => ({
              [c]: start[c] + (end[c] - start[c]) / 2,
            })),
          );

          const relLink = { x: end.x - start.x, y: end.y - start.y };
          const maxTextLength =
            Math.sqrt(Math.pow(relLink.x, 2) + Math.pow(relLink.y, 2)) - LABEL_NODE_MARGIN * 2;

          let textAngle = Math.atan2(relLink.y, relLink.x);
          if (textAngle > Math.PI / 2) textAngle = -(Math.PI - textAngle);
          if (textAngle < -Math.PI / 2) textAngle = -(-Math.PI - textAngle);

          const label = link.name;

          ctx.font = '1px Sans-Serif';
          const fontSize = Math.min(
            MAX_FONT_SIZE,
            maxTextLength / ctx.measureText(label).width,
          );
          if (fontSize < 2) return;

          ctx.font = `${fontSize}px Sans-Serif`;
          const textWidth = ctx.measureText(label).width;
          const bckgDimensions = [textWidth, fontSize].map((n) => n + fontSize * 0.2);

          ctx.save();
          ctx.translate(textPos.x, textPos.y);
          ctx.rotate(textAngle);

          ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
          ctx.fillRect(
            -bckgDimensions[0] / 2,
            -bckgDimensions[1] / 2,
            bckgDimensions[0],
            bckgDimensions[1],
          );

          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
          ctx.fillText(label, 0, 0);
          ctx.restore();
        }}
        nodeCanvasObjectMode={() => 'replace'}
        nodeCanvasObject={(node: any, ctx, globalScale) => {
          const label = node.name;
          const fontSize = Math.max(8, 12 / globalScale);

          if (!Number.isFinite(node.x) || !Number.isFinite(node.y)) return;

          if (node.group === 'complaint') {
            // Draw glow
            const gradient = ctx.createRadialGradient(node.x, node.y, 0, node.x, node.y, COMPLAINT_RADIUS * 2);
            gradient.addColorStop(0, 'rgba(245, 158, 11, 0.15)');
            gradient.addColorStop(1, 'rgba(245, 158, 11, 0)');
            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.arc(node.x, node.y, COMPLAINT_RADIUS * 2, 0, 2 * Math.PI);
            ctx.fill();

            // Outer ring
            ctx.beginPath();
            ctx.arc(node.x, node.y, COMPLAINT_RADIUS + 2, 0, 2 * Math.PI);
            ctx.fillStyle = 'rgba(245, 158, 11, 0.6)';
            ctx.lineWidth = 2;
            ctx.stroke();

            // Image thumbnail inside node
            const img = node.complaint?.imageUrl ? IMAGE_CACHE.get(node.complaint.imageUrl) : null;
            const r = COMPLAINT_RADIUS;

            ctx.save();
            ctx.beginPath();
            ctx.arc(node.x, node.y, r, 0, 2 * Math.PI);
            ctx.clip();

            if (img && img.complete && img.naturalWidth > 0) {
              ctx.drawImage(img, node.x - r, node.y - r, r * 2, r * 2);
            } else {
              ctx.fillStyle = '#f59e0b';
              ctx.fillRect(node.x - r, node.y - r, r * 2, r * 2);
              ctx.fillStyle = '#0f172a';
              ctx.font = `${r}px sans-serif`;
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.fillText('!', node.x, node.y + 1);
            }
            ctx.restore();

            // ID label below
            if (globalScale > 0.8) {
              ctx.font = `${fontSize * 0.7}px monospace`;
              ctx.textAlign = 'center';
              ctx.textBaseline = 'top';
              ctx.fillStyle = 'rgba(245, 158, 11, 0.9)';
              ctx.fillText(label, node.x, node.y + r + 4);
            }
          } else {
            // Group nodes: colored circles with label
            const r = NODE_RADIUS;

            // Glow for group nodes
            const gradient = ctx.createRadialGradient(node.x, node.y, 0, node.x, node.y, r * 2.5);
            gradient.addColorStop(0, `${node.color}33`);
            gradient.addColorStop(1, 'transparent');
            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.arc(node.x, node.y, r * 2.5, 0, 2 * Math.PI);
            ctx.fill();

            // Circle
            ctx.beginPath();
            ctx.arc(node.x, node.y, r, 0, 2 * Math.PI);
            ctx.fillStyle = node.color;
            ctx.fill();
            ctx.strokeStyle = 'rgba(255,255,255,0.3)';
            ctx.lineWidth = 1.5;
            ctx.stroke();

            // Label
            if (globalScale > 0.5) {
              ctx.font = `${fontSize * 0.7}px sans-serif`;
              ctx.textAlign = 'center';
              ctx.textBaseline = 'top';
              ctx.fillStyle = 'rgba(255,255,255,0.8)';
              ctx.fillText(label, node.x, node.y + r + 4);
            }
          }
        }}
        onNodeClick={handleNodeClick}
        onNodeHover={setHoveredNode}
      />

      {/* Tooltip on hover */}
      {hoveredNode?.complaint && (
        <div
          className="absolute bg-slate-900/95 backdrop-blur border border-white/10 rounded-xl p-3 shadow-2xl z-30 pointer-events-none"
          style={{ left: 16, bottom: 16 }}
        >
          <div className="flex items-center gap-2 mb-1">
            <span className="font-mono text-xs text-teal-400">{hoveredNode.complaint.id}</span>
          </div>
          <p className="text-xs text-slate-300 max-w-[200px] line-clamp-2">
            {hoveredNode.complaint.originalText}
          </p>
          <div className="flex gap-2 mt-1.5 text-[10px] text-slate-500">
            <span>{t(`cat.${hoveredNode.complaint.category}`)}</span>
            <span>·</span>
            <span className={
              hoveredNode.complaint.priority === 'urgent' ? 'text-amber-400' :
              hoveredNode.complaint.priority === 'normal' ? 'text-blue-400' : 'text-slate-400'
            }>
              {t(`prio.${hoveredNode.complaint.priority}`)}
            </span>
          </div>
        </div>
      )}

      {/* Filter bar */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10 flex flex-wrap gap-2 items-center justify-center">
        <div className="flex items-center gap-1.5 bg-slate-900/90 backdrop-blur border border-white/10 rounded-xl px-3 py-1.5">
          <Filter size={14} className="text-slate-400 shrink-0" />
          <select
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value as Category | 'all')}
            className="bg-transparent text-xs text-slate-300 border-none outline-none cursor-pointer appearance-none px-1 py-0.5"
          >
            <option value="all">Toutes catégories</option>
            {(['voirie','eau','electricite','assainissement','eclairage','espaces_verts','autre'] as Category[]).map((c) => (
              <option key={c} value={c} className="bg-slate-900">{t(`cat.${c}`)}</option>
            ))}
          </select>
          <span className="text-slate-600">|</span>
          <select
            value={prioFilter}
            onChange={(e) => setPrioFilter(e.target.value as Priority | 'all')}
            className="bg-transparent text-xs text-slate-300 border-none outline-none cursor-pointer appearance-none px-1 py-0.5"
          >
            <option value="all">Toutes priorités</option>
            {(['urgent','normal','low'] as Priority[]).map((p) => (
              <option key={p} value={p} className="bg-slate-900">{t(`prio.${p}`)}</option>
            ))}
          </select>
          <span className="text-slate-600">|</span>
          <select
            value={statFilter}
            onChange={(e) => setStatFilter(e.target.value as Status | 'all')}
            className="bg-transparent text-xs text-slate-300 border-none outline-none cursor-pointer appearance-none px-1 py-0.5"
          >
            <option value="all">Tous statuts</option>
            {(['pending','processing','validated','rejected','resolved'] as Status[]).map((s) => (
              <option key={s} value={s} className="bg-slate-900">{t(`stat.${s}`)}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Legend */}
      <div
        className="absolute top-20 left-6 bg-slate-900/80 backdrop-blur p-4 rounded-xl border border-white/10 text-sm z-10"
        dir="ltr"
      >
        <h4 className="font-bold mb-3 text-slate-300">{t('kg.legend')}</h4>
        <div className="flex items-center gap-3 mb-2">
          <div className="w-5 h-5 rounded-full bg-amber-500 shrink-0 flex items-center justify-center text-[10px] font-bold text-slate-900">!</div>
          <span className="text-slate-300">{t('kg.complaint')}</span>
        </div>
        <div className="flex items-center gap-3 mb-2">
          <div className="w-4 h-4 rounded-full bg-blue-500 shrink-0" />
          <span className="text-slate-300">{t('kg.category')}</span>
        </div>
        <div className="flex items-center gap-3 mb-2">
          <div className="w-4 h-4 rounded-full bg-emerald-500 shrink-0" />
          <span className="text-slate-300">{t('kg.status')}</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-4 h-4 rounded-full bg-purple-500 shrink-0" />
          <span className="text-slate-300">{t('kg.location')}</span>
        </div>
      </div>
    </div>
  );
}
