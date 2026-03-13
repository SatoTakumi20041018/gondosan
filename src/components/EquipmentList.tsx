'use client';

import { useStore } from '@/lib/store';
import { CATEGORY_LABELS, STATUS_LABELS, STATUS_COLORS, EquipmentCategory, EquipmentStatus } from '@/lib/types';
import { Search, ArrowRight } from 'lucide-react';
import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';

export default function EquipmentList() {
  const { equipment, predictions } = useStore();
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState<EquipmentCategory | 'all'>('all');
  const [filterStatus, setFilterStatus] = useState<EquipmentStatus | 'all'>('all');

  const filtered = useMemo(() => equipment.filter(eq => {
    if (search && !eq.name.toLowerCase().includes(search.toLowerCase()) && !eq.model.toLowerCase().includes(search.toLowerCase()) && !eq.manufacturer.toLowerCase().includes(search.toLowerCase())) return false;
    if (filterCategory !== 'all' && eq.category !== filterCategory) return false;
    if (filterStatus !== 'all' && eq.status !== filterStatus) return false;
    return true;
  }), [equipment, search, filterCategory, filterStatus]);

  return (
    <div className="space-y-4">
      <div className="card !p-4">
        <div className="flex flex-wrap gap-4 items-center">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input className="input-field !pl-10" placeholder="設備名・型番・メーカーで検索..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <select className="input-field !w-auto" value={filterCategory} onChange={e => setFilterCategory(e.target.value as any)}>
            <option value="all">全カテゴリ</option>
            {Object.entries(CATEGORY_LABELS).map(([key, label]) => (<option key={key} value={key}>{label}</option>))}
          </select>
          <select className="input-field !w-auto" value={filterStatus} onChange={e => setFilterStatus(e.target.value as any)}>
            <option value="all">全ステータス</option>
            {Object.entries(STATUS_LABELS).map(([key, label]) => (<option key={key} value={key}>{label}</option>))}
          </select>
        </div>
      </div>
      <p className="text-sm text-slate-400">{filtered.length}件の設備</p>
      <div className="card !p-0 overflow-hidden">
        <table className="w-full">
          <thead><tr className="border-b border-slate-700/50 bg-slate-800/30">
            <th className="text-left text-xs text-slate-400 font-medium p-4">ステータス</th>
            <th className="text-left text-xs text-slate-400 font-medium p-4">設備名</th>
            <th className="text-left text-xs text-slate-400 font-medium p-4">カテゴリ</th>
            <th className="text-left text-xs text-slate-400 font-medium p-4">メーカー / 型番</th>
            <th className="text-left text-xs text-slate-400 font-medium p-4">設置場所</th>
            <th className="text-left text-xs text-slate-400 font-medium p-4">次回点検</th>
            <th className="text-left text-xs text-slate-400 font-medium p-4">交換予測</th>
            <th className="p-4"></th>
          </tr></thead>
          <tbody>{filtered.map(eq => {
            const pred = predictions.find(p => p.equipmentId === eq.id);
            return (
              <tr key={eq.id} className="border-b border-slate-700/30 hover:bg-slate-800/30 cursor-pointer transition-colors" onClick={() => router.push(`/equipment/${eq.id}`)}>
                <td className="p-4"><span className="badge text-xs" style={{ backgroundColor: STATUS_COLORS[eq.status] + '20', color: STATUS_COLORS[eq.status] }}>{STATUS_LABELS[eq.status]}</span></td>
                <td className="p-4"><p className="text-sm font-medium text-white">{eq.name}</p></td>
                <td className="p-4"><span className="text-sm text-slate-400">{CATEGORY_LABELS[eq.category]}</span></td>
                <td className="p-4"><p className="text-sm text-slate-300">{eq.manufacturer}</p><p className="text-xs text-slate-500">{eq.model}</p></td>
                <td className="p-4"><span className="text-sm text-slate-300">{eq.location.floor}F {eq.location.room}</span></td>
                <td className="p-4"><span className="text-sm text-slate-300">{eq.nextInspectionDate || '-'}</span></td>
                <td className="p-4">{pred && <span className={`text-xs font-medium ${pred.urgency === 'critical' ? 'text-red-400' : pred.urgency === 'high' ? 'text-yellow-400' : pred.urgency === 'medium' ? 'text-blue-400' : 'text-slate-400'}`}>{pred.predictedDate}</span>}</td>
                <td className="p-4"><ArrowRight className="w-4 h-4 text-slate-500" /></td>
              </tr>
            );
          })}</tbody>
        </table>
      </div>
    </div>
  );
}
