'use client';

import { useStore } from '@/lib/store';
import { CATEGORY_LABELS, STATUS_LABELS, STATUS_COLORS } from '@/lib/types';
import { AlertTriangle, ArrowRight, Database, Zap } from 'lucide-react';
import { useRouter } from 'next/navigation';

const urgencyConfig = {
  critical: { label: '緊急', color: 'text-red-400', bg: 'bg-red-500/10', border: 'border-red-500/30', icon: '🔴' },
  high: { label: '高', color: 'text-yellow-400', bg: 'bg-yellow-500/10', border: 'border-yellow-500/30', icon: '🟡' },
  medium: { label: '中', color: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/30', icon: '🔵' },
  low: { label: '低', color: 'text-slate-400', bg: 'bg-slate-500/10', border: 'border-slate-700/30', icon: '⚪' },
};

export default function PredictionList() {
  const { predictions, equipment } = useStore();
  const router = useRouter();

  return (
    <div className="space-y-6">
      <div className="card">
        <div className="flex items-center gap-2 mb-3"><Zap className="w-5 h-5 text-cyan-400" /><h3 className="text-lg font-bold text-white">AI交換予測エンジン</h3></div>
        <p className="text-sm text-slate-400">耐用年数・点検データ・故障履歴を総合分析し、最適な交換時期を予測。データ蓄積で精度向上。</p>
        <div className="flex gap-6 mt-4">
          {(['critical', 'high', 'medium', 'low'] as const).map(u => (
            <div key={u} className="flex items-center gap-2"><span>{urgencyConfig[u].icon}</span><span className={`text-sm font-medium ${urgencyConfig[u].color}`}>{urgencyConfig[u].label}: {predictions.filter(p => p.urgency === u).length}</span></div>
          ))}
        </div>
      </div>
      <div className="space-y-3">
        {predictions.map(pred => {
          const eq = equipment.find(e => e.id === pred.equipmentId);
          if (!eq) return null;
          const config = urgencyConfig[pred.urgency];
          return (
            <button key={pred.equipmentId} onClick={() => router.push(`/equipment/${eq.id}`)} className={`w-full card-hover !p-5 text-left ${config.bg} ${config.border}`}>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <span className={`text-sm font-bold ${config.color}`}>{config.label}</span>
                    <h4 className="text-base font-bold text-white">{eq.name}</h4>
                    <span className="badge text-xs" style={{ backgroundColor: STATUS_COLORS[eq.status] + '20', color: STATUS_COLORS[eq.status] }}>{STATUS_LABELS[eq.status]}</span>
                  </div>
                  <p className="text-sm text-slate-400 mt-1">{CATEGORY_LABELS[eq.category]} | {eq.manufacturer} {eq.model}</p>
                  <div className="flex flex-wrap gap-4 mt-3">
                    <div><p className="text-xs text-slate-500">推定交換時期</p><p className="text-sm font-bold text-white">{pred.predictedDate}</p></div>
                    <div><p className="text-xs text-slate-500">推定費用</p><p className="text-sm font-bold text-white">¥{pred.estimatedCost.toLocaleString()}</p></div>
                    <div><p className="text-xs text-slate-500">信頼度</p><div className="flex items-center gap-1.5"><div className="w-16 h-1.5 bg-slate-700 rounded-full overflow-hidden"><div className="h-full bg-cyan-400 rounded-full" style={{ width: `${pred.confidence * 100}%` }} /></div><span className="text-sm text-cyan-400">{Math.round(pred.confidence * 100)}%</span></div></div>
                    <div><p className="text-xs text-slate-500">データポイント</p><div className="flex items-center gap-1"><Database className="w-3 h-3 text-slate-500" /><span className="text-sm text-white">{pred.dataPointsUsed}</span></div></div>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">{pred.reasons.slice(0, 3).map((reason, idx) => (<span key={idx} className="text-xs text-slate-400 bg-slate-800/80 px-2 py-1 rounded">{reason}</span>))}</div>
                </div>
                <ArrowRight className="w-5 h-5 text-slate-500 mt-1 flex-shrink-0" />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
