'use client';

import { useStore } from '@/lib/store';
import { CATEGORY_LABELS, STATUS_LABELS, STATUS_COLORS } from '@/lib/types';
import { Activity, AlertTriangle, CheckCircle2, Clock, Wrench, XCircle, TrendingDown, Calendar } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';

export default function Dashboard() {
  const { equipment, predictions } = useStore();
  const router = useRouter();

  const statusCounts = {
    running: equipment.filter(e => e.status === 'running').length,
    stopped: equipment.filter(e => e.status === 'stopped').length,
    maintenance: equipment.filter(e => e.status === 'maintenance').length,
    warning: equipment.filter(e => e.status === 'warning').length,
    replace_soon: equipment.filter(e => e.status === 'replace_soon').length,
  };

  const urgentPredictions = predictions.filter(p => p.urgency === 'critical' || p.urgency === 'high');

  const upcomingInspections = equipment.filter(eq => {
    if (!eq.nextInspectionDate) return false;
    const days = Math.ceil((new Date(eq.nextInspectionDate).getTime() - new Date('2026-03-13').getTime()) / (1000 * 60 * 60 * 24));
    return days >= 0 && days <= 30;
  });

  const categoryData = Object.entries(
    equipment.reduce((acc, eq) => { acc[eq.category] = (acc[eq.category] || 0) + 1; return acc; }, {} as Record<string, number>)
  ).map(([key, value]) => ({ name: CATEGORY_LABELS[key as keyof typeof CATEGORY_LABELS] || key, value }));

  const pieColors = ['#06b6d4', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6', '#64748b'];

  const statusData = Object.entries(statusCounts).map(([key, value]) => ({
    name: STATUS_LABELS[key as keyof typeof STATUS_LABELS], value,
    color: STATUS_COLORS[key as keyof typeof STATUS_COLORS],
  }));

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard icon={<CheckCircle2 className="w-5 h-5" />} label="稼働中" value={statusCounts.running} color="text-emerald-400" bg="bg-emerald-500/10" />
        <StatCard icon={<AlertTriangle className="w-5 h-5" />} label="注意" value={statusCounts.warning} color="text-yellow-400" bg="bg-yellow-500/10" />
        <StatCard icon={<XCircle className="w-5 h-5" />} label="要交換" value={statusCounts.replace_soon} color="text-red-400" bg="bg-red-500/10" />
        <StatCard icon={<Wrench className="w-5 h-5" />} label="点検中" value={statusCounts.maintenance} color="text-blue-400" bg="bg-blue-500/10" />
        <StatCard icon={<Activity className="w-5 h-5" />} label="全設備" value={equipment.length} color="text-cyan-400" bg="bg-cyan-500/10" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <div className="flex items-center gap-2 mb-4">
            <TrendingDown className="w-5 h-5 text-red-400" />
            <h3 className="text-lg font-bold text-white">交換推奨アラート</h3>
          </div>
          {urgentPredictions.length === 0 ? (
            <p className="text-slate-400 text-sm">緊急の交換推奨はありません</p>
          ) : (
            <div className="space-y-3">
              {urgentPredictions.slice(0, 5).map(pred => {
                const eq = equipment.find(e => e.id === pred.equipmentId);
                if (!eq) return null;
                return (
                  <button key={pred.equipmentId} onClick={() => router.push(`/equipment/${eq.id}`)}
                    className="w-full flex items-start gap-3 p-3 rounded-lg bg-slate-800/50 hover:bg-slate-700/50 transition-all text-left">
                    <div className={`mt-0.5 w-2.5 h-2.5 rounded-full flex-shrink-0 ${pred.urgency === 'critical' ? 'bg-red-500' : 'bg-yellow-500'}`} />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-white">{eq.name}</p>
                      <p className="text-xs text-slate-400 mt-0.5">{pred.reasons[0]}</p>
                      <div className="flex items-center gap-3 mt-1.5">
                        <span className={`text-xs font-medium ${pred.urgency === 'critical' ? 'text-red-400' : 'text-yellow-400'}`}>
                          {pred.urgency === 'critical' ? '緊急' : '高'}
                        </span>
                        <span className="text-xs text-slate-500">推定交換: {pred.predictedDate}</span>
                        <span className="text-xs text-slate-500">信頼度: {Math.round(pred.confidence * 100)}%</span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="card">
          <div className="flex items-center gap-2 mb-4">
            <Calendar className="w-5 h-5 text-cyan-400" />
            <h3 className="text-lg font-bold text-white">30日以内の点検予定</h3>
          </div>
          {upcomingInspections.length === 0 ? (
            <p className="text-slate-400 text-sm">30日以内の点検予定はありません</p>
          ) : (
            <div className="space-y-2">
              {upcomingInspections.map(eq => {
                const daysUntil = Math.ceil((new Date(eq.nextInspectionDate!).getTime() - new Date('2026-03-13').getTime()) / (1000 * 60 * 60 * 24));
                return (
                  <button key={eq.id} onClick={() => router.push(`/equipment/${eq.id}`)}
                    className="w-full flex items-center justify-between p-3 rounded-lg bg-slate-800/50 hover:bg-slate-700/50 transition-all text-left">
                    <div className="flex items-center gap-3">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: STATUS_COLORS[eq.status] }} />
                      <div>
                        <p className="text-sm text-white">{eq.name}</p>
                        <p className="text-xs text-slate-400">{CATEGORY_LABELS[eq.category]}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={`text-sm font-medium ${daysUntil <= 7 ? 'text-yellow-400' : 'text-slate-300'}`}>
                        {daysUntil === 0 ? '今日' : `${daysUntil}日後`}
                      </p>
                      <p className="text-xs text-slate-500">{eq.nextInspectionDate}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="text-lg font-bold text-white mb-4">カテゴリ別設備数</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={categoryData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={3} dataKey="value">
                {categoryData.map((_, idx) => (<Cell key={idx} fill={pieColors[idx % pieColors.length]} />))}
              </Pie>
              <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex flex-wrap gap-3 mt-2 justify-center">
            {categoryData.map((d, idx) => (
              <div key={d.name} className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: pieColors[idx % pieColors.length] }} />
                <span className="text-xs text-slate-400">{d.name}: {d.value}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="card">
          <h3 className="text-lg font-bold text-white mb-4">ステータス別</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={statusData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis type="number" tick={{ fill: '#94a3b8', fontSize: 12 }} />
              <YAxis type="category" dataKey="name" tick={{ fill: '#94a3b8', fontSize: 12 }} width={80} />
              <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }} />
              <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                {statusData.map((entry, idx) => (<Cell key={idx} fill={entry.color} />))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, color, bg }: { icon: React.ReactNode; label: string; value: number; color: string; bg: string }) {
  return (
    <div className="card">
      <div className="flex items-center gap-3">
        <div className={`w-10 h-10 rounded-lg ${bg} flex items-center justify-center ${color}`}>{icon}</div>
        <div>
          <p className="stat-value text-2xl">{value}</p>
          <p className="stat-label">{label}</p>
        </div>
      </div>
    </div>
  );
}
