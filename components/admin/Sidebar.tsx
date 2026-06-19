'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Map, Network, FileText, AlertTriangle, Settings } from 'lucide-react';
import { useLang } from '@/lib/i18n/context';

export function Sidebar() {
  const pathname = usePathname();
  const { t, lang } = useLang();

  const links = [
    { href: '/dashboard', icon: LayoutDashboard, navKey: 'nav.dashboard' },
    { href: '/complaints', icon: AlertTriangle, navKey: 'nav.complaints' },
    { href: '/map', icon: Map, navKey: 'nav.map' },
    { href: '/knowledge-graph', icon: Network, navKey: 'nav.knowledge' },
    { href: '/reports', icon: FileText, navKey: 'nav.reports' },
    { href: '/citizen', icon: LayoutDashboard, navKey: 'nav.citizen' },
  ];

  return (
    <aside className="w-72 bg-slate-900 border-l border-white/10 flex flex-col h-screen">
      <div className="p-6 border-b border-white/10">
        <h1 className="text-2xl font-bold bg-gradient-to-r from-teal-400 to-emerald-400 bg-clip-text text-transparent">
          Nidaa {lang === 'ar' ? 'إدارة' : 'Admin'}
        </h1>
        <p className="text-slate-400 text-sm mt-1">{t('nav.adminPanel')}</p>
      </div>

      <nav className="flex-1 p-4 space-y-2">
        {links.map((link) => {
          const isActive = pathname.startsWith(link.href);
          const Icon = link.icon;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`flex items-center gap-4 px-4 py-3 rounded-xl transition-all ${
                isActive
                  ? 'bg-teal-500/20 text-teal-400 border border-teal-500/50'
                  : 'text-slate-300 hover:bg-white/5 hover:text-white'
              }`}
            >
              <Icon size={20} />
              <div className="flex flex-col">
                <span className="font-semibold text-lg">{t(`${link.navKey}`)}</span>
              </div>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/10">
        <button className="flex items-center gap-4 px-4 py-3 w-full rounded-xl text-slate-300 hover:bg-white/5 hover:text-white transition-all">
          <Settings size={20} />
          <div className="flex flex-col items-start">
            <span className="font-semibold">{t('nav.settings')}</span>
          </div>
        </button>
      </div>
    </aside>
  );
}
