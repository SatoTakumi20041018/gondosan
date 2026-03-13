'use client';

import { useStore } from '@/lib/store';
import { floors } from '@/lib/mock-data';
import {
  LayoutDashboard,
  Map,
  ClipboardList,
  Calendar,
  TrendingUp,
  Building2,
  ChevronRight,
  Phone,
  MessageSquare,
  FolderOpen,
  Info,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const equipmentNavItems = [
  { href: '/', icon: LayoutDashboard, label: 'ダッシュボード' },
  { href: '/floor-map', icon: Map, label: 'フロアマップ' },
  { href: '/equipment', icon: ClipboardList, label: '設備一覧' },
  { href: '/timeline', icon: Calendar, label: '保全タイムライン' },
  { href: '/predictions', icon: TrendingUp, label: '交換予測' },
];

const callCenterNavItems = [
  { href: '/centers', icon: Phone, label: 'コールセンターダッシュボード' },
  { href: '/contact', icon: MessageSquare, label: 'お問い合わせ' },
  { href: '/projects', icon: FolderOpen, label: '物件プロジェクト' },
  { href: '/about', icon: Info, label: '会社情報' },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { selectedFloor, setSelectedFloor } = useStore();

  const renderNavItem = (item: { href: string; icon: React.ComponentType<{ className?: string }>; label: string }) => {
    const isActive = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
    return (
      <Link
        key={item.href}
        href={item.href}
        className={`flex items-center gap-3 px-4 py-2.5 rounded-lg transition-all duration-200 group ${
          isActive
            ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20'
            : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
        }`}
      >
        <item.icon
          className={`w-5 h-5 flex-shrink-0 ${
            isActive ? 'text-cyan-400' : 'text-slate-500 group-hover:text-slate-300'
          }`}
        />
        <span className="text-sm font-medium">{item.label}</span>
        {isActive && <ChevronRight className="w-4 h-4 ml-auto flex-shrink-0" />}
      </Link>
    );
  };

  return (
    <aside className="w-64 bg-slate-900/80 border-r border-slate-700/50 h-screen sticky top-0 flex flex-col">
      {/* Logo */}
      <div className="p-6 border-b border-slate-700/50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-cyan-400 to-blue-500 rounded-lg flex items-center justify-center">
            <Building2 className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-white">GONDOSAN</h1>
            <p className="text-xs text-slate-400">設備ライフサイクル管理</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-6 overflow-y-auto">
        {/* 設備管理セクション */}
        <div>
          <p className="text-xs text-slate-500 uppercase tracking-wider mb-3 px-2">
            設備管理
          </p>
          <div className="space-y-1">
            {equipmentNavItems.map(renderNavItem)}
          </div>
        </div>

        {/* セパレーター */}
        <div className="border-t border-slate-700/50" />

        {/* コールセンターセクション */}
        <div>
          <p className="text-xs text-slate-500 uppercase tracking-wider mb-3 px-2">
            コールセンター
          </p>
          <div className="space-y-1">
            {callCenterNavItems.map(renderNavItem)}
          </div>
        </div>
      </nav>

      {/* Floor Selector */}
      <div className="p-4 border-t border-slate-700/50">
        <p className="text-xs text-slate-500 uppercase tracking-wider mb-3 px-2">フロア選択</p>
        <div className="space-y-1">
          {[...floors].sort((a, b) => b.number - a.number).map(floor => (
            <button
              key={floor.number}
              onClick={() => setSelectedFloor(floor.number)}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-all ${
                selectedFloor === floor.number
                  ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              {floor.name}
            </button>
          ))}
        </div>
      </div>
    </aside>
  );
}
