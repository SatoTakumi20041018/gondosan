'use client';

import { useStore } from '@/lib/store';
import { CATEGORY_LABELS, EquipmentCategory, Equipment, ReplacementPrediction } from '@/lib/types';
import { useRouter } from 'next/navigation';
import { addMonths, differenceInDays, format } from 'date-fns';

const TODAY = new Date('2026-03-13');
const MONTHS_AHEAD = 12;

export default function Timeline() {
  const { equipment, predictions } = useStore();
  const router = useRouter();

  const months = Array.from({ length: MONTHS_AHEAD }, (_, i) => ({ label: format(addMonths(TODAY, i), 'yy/MM'), start: addMonths(TODAY, i) }));

  type TimelineItem = ReplacementPrediction & { eq: Equipment; daysFromNow: number; monthIndex: number };
  const timelineItems: TimelineItem[] = predictions.filter(p => p.urgency !== 'low').map(pred => {
    const eq = equipment.find(e => e.id === pred.equipmentId);
    if (!eq) return null;
    const daysFromNow = differenceInDays(new Date(pred.predictedDate), TODAY);
    return { ...pred, eq, daysFromNow, monthIndex: Math.floor(daysFromNow / 30) };
  }).filter((x): x is TimelineItem => x !== null);

  type InspItem = { eq: Equipment; date: string; daysFromNow: number; monthIndex: number };
  const inspectionItems: InspItem[] = equipment.filter(eq => eq.nextInspectionDate).map(eq => {
    const daysFromNow = differenceInDays(new Date(eq.nextInspectionDate!), TODAY);
    if (daysFromNow < 0 || daysFromNow > MONTHS_AHEAD * 30) return null;
    return { eq, date: eq.nextInspectionDate!, daysFromNow, monthIndex: Math.floor(daysFromNow / 30) };
  }).filter((x): x is InspItem => x !== null);

  const monthlyReplacements = months.map((_, idx) => timelineItems.filter((i) => i.monthIndex === idx));
  const monthlyInspections = months.map((_, idx) => inspectionItems.filter((i) => i.monthIndex === idx));

  const totalCost3m = timelineItems.filter((i) => i.monthIndex < 3).reduce((s, i) => s + i.estimatedCost, 0);
  const totalCost6m = timelineItems.filter((i) => i.monthIndex < 6).reduce((s, i) => s + i.estimatedCost, 0);
  const totalCost12m = timelineItems.filter((i) => i.monthIndex < 12).reduce((s, i) => s + i.estimatedCost, 0);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 gap-4">
        <div className="card"><p className="text-sm text-slate-400">3ヶ月以内</p><p className="text-2xl font-bold text-white mt-1">¥{totalCost3m.toLocaleString()}</p><p className="text-xs text-slate-500 mt-1">{timelineItems.filter((i) => i.monthIndex < 3).length}件の交換予定</p></div>
        <div className="card"><p className="text-sm text-slate-400">6ヶ月以内</p><p className="text-2xl font-bold text-white mt-1">¥{totalCost6m.toLocaleString()}</p><p className="text-xs text-slate-500 mt-1">{timelineItems.filter((i) => i.monthIndex < 6).length}件の交換予定</p></div>
        <div className="card"><p className="text-sm text-slate-400">12ヶ月以内</p><p className="text-2xl font-bold text-white mt-1">¥{totalCost12m.toLocaleString()}</p><p className="text-xs text-slate-500 mt-1">{timelineItems.filter((i) => i.monthIndex < 12).length}件の交換予定</p></div>
      </div>

      <div className="card overflow-x-auto">
        <h3 className="text-lg font-bold text-white mb-4">保全タイムライン（12ヶ月）</h3>
        <div className="min-w-[900px]">
          <div className="flex border-b border-slate-700/50 pb-2 mb-4">
            <div className="w-48 flex-shrink-0 text-xs text-slate-500">設備名</div>
            <div className="flex-1 flex">{months.map((m, idx) => (<div key={idx} className={`flex-1 text-center text-xs ${idx === 0 ? 'text-cyan-400 font-bold' : 'text-slate-500'}`}>{m.label}</div>))}</div>
          </div>
          {timelineItems.map((item) => (
            <div key={item.equipmentId} className="flex items-center hover:bg-slate-800/30 rounded-lg py-1.5 cursor-pointer transition-colors" onClick={() => router.push(`/equipment/${item.equipmentId}`)}>
              <div className="w-48 flex-shrink-0 pr-4"><p className="text-sm text-white truncate">{item.eq.name}</p><p className="text-xs text-slate-500">{CATEGORY_LABELS[item.eq.category]}</p></div>
              <div className="flex-1 flex relative h-8">
                {months.map((_, idx) => (<div key={idx} className="flex-1 border-l border-slate-800/50" />))}
                <div className="absolute top-1 h-6 rounded-md flex items-center px-2" style={{
                  left: `${(item.monthIndex / MONTHS_AHEAD) * 100}%`, width: `${Math.max(100 / MONTHS_AHEAD, 2)}%`,
                  backgroundColor: item.urgency === 'critical' ? '#ef4444' : item.urgency === 'high' ? '#f59e0b' : '#3b82f6', opacity: 0.8,
                }}><span className="text-[10px] text-white font-medium truncate">{item.predictedDate.slice(5)}</span></div>
              </div>
            </div>
          ))}
          {timelineItems.length === 0 && <p className="text-slate-400 text-sm py-4 text-center">12ヶ月以内の交換予定はありません</p>}
        </div>
      </div>

      <div className="card">
        <h3 className="text-lg font-bold text-white mb-4">月別 点検・交換予定</h3>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {months.slice(0, 8).map((m, idx) => (
            <div key={idx} className={`p-4 rounded-lg border ${idx === 0 ? 'bg-cyan-500/5 border-cyan-500/30' : 'bg-slate-800/30 border-slate-700/30'}`}>
              <p className={`text-sm font-bold ${idx === 0 ? 'text-cyan-400' : 'text-white'}`}>{m.label}</p>
              {monthlyReplacements[idx].length > 0 && <div className="mt-2 space-y-1">{monthlyReplacements[idx].map((r) => (<div key={r.equipmentId} className="flex items-center gap-1.5"><div className={`w-1.5 h-1.5 rounded-full ${r.urgency === 'critical' ? 'bg-red-500' : 'bg-yellow-500'}`} /><span className="text-xs text-slate-300 truncate">{r.eq.name}</span></div>))}</div>}
              {monthlyInspections[idx].length > 0 && <div className="mt-2 space-y-1">{monthlyInspections[idx].slice(0, 3).map((i) => (<div key={i.eq.id} className="flex items-center gap-1.5"><div className="w-1.5 h-1.5 rounded-full bg-cyan-500" /><span className="text-xs text-slate-400 truncate">{i.eq.name}</span></div>))}{monthlyInspections[idx].length > 3 && <span className="text-xs text-slate-500">+{monthlyInspections[idx].length - 3}件</span>}</div>}
              {monthlyReplacements[idx].length === 0 && monthlyInspections[idx].length === 0 && <p className="text-xs text-slate-600 mt-2">予定なし</p>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
