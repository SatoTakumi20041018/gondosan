'use client';

import { useStore } from '@/lib/store';
import { CATEGORY_LABELS, STATUS_LABELS, STATUS_COLORS, InspectionRecord } from '@/lib/types';
import { ArrowLeft, MapPin, AlertTriangle, CheckCircle2, XCircle, Wrench, Plus, TrendingDown, BarChart3, Shield, Clock } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { format } from 'date-fns';

export default function EquipmentDetail({ equipmentId }: { equipmentId: string }) {
  const { equipment, getEquipmentInspections, getEquipmentFailures, getEquipmentPrediction, addInspection } = useStore();
  const router = useRouter();
  const [showForm, setShowForm] = useState(false);
  const eq = equipment.find(e => e.id === equipmentId);
  if (!eq) return <div className="text-slate-400 p-8">設備が見つかりません</div>;

  const eqInspections = getEquipmentInspections(equipmentId);
  const eqFailures = getEquipmentFailures(equipmentId);
  const prediction = getEquipmentPrediction(equipmentId);

  const conditionData = [...eqInspections].reverse().map(ins => ({
    date: format(new Date(ins.date), 'yy/MM'), condition: ins.condition,
  }));

  const ageYears = Math.round((new Date('2026-03-13').getTime() - new Date(eq.installDate).getTime()) / (1000 * 60 * 60 * 24 * 365) * 10) / 10;
  const lifespanPercent = Math.min(100, Math.round((ageYears / eq.lifespanYears) * 100));

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <button onClick={() => router.back()} className="btn-secondary !px-3 !py-2"><ArrowLeft className="w-4 h-4" /></button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-white">{eq.name}</h1>
            <span className="badge text-xs" style={{ backgroundColor: STATUS_COLORS[eq.status] + '20', color: STATUS_COLORS[eq.status] }}>
              {STATUS_LABELS[eq.status]}
            </span>
          </div>
          <p className="text-slate-400 text-sm mt-1">{CATEGORY_LABELS[eq.category]} | {eq.manufacturer} {eq.model}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card space-y-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2"><BarChart3 className="w-4 h-4 text-cyan-400" /> 基本情報</h3>
          <InfoRow label="型番" value={eq.model} />
          <InfoRow label="製造元" value={eq.manufacturer} />
          <InfoRow label="シリアル" value={eq.serialNumber} />
          <InfoRow label="設置日" value={eq.installDate} />
          <InfoRow label="耐用年数" value={`${eq.lifespanYears}年`} />
          <InfoRow label="経過年数" value={`${ageYears}年`} />
          <InfoRow label="保証期限" value={eq.warrantyUntil} />
          <div>
            <div className="flex justify-between text-xs text-slate-400 mb-1">
              <span>耐用年数進行度</span>
              <span className={lifespanPercent >= 90 ? 'text-red-400' : lifespanPercent >= 75 ? 'text-yellow-400' : 'text-slate-400'}>{lifespanPercent}%</span>
            </div>
            <div className="w-full h-2 bg-slate-700 rounded-full overflow-hidden">
              <div className="h-full rounded-full transition-all duration-500" style={{ width: `${lifespanPercent}%`, backgroundColor: lifespanPercent >= 90 ? '#ef4444' : lifespanPercent >= 75 ? '#f59e0b' : '#22c55e' }} />
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm text-slate-400"><MapPin className="w-4 h-4" /><span>{eq.location.floor}F {eq.location.room}</span></div>
          {eq.notes && <div className="p-3 bg-slate-800/50 rounded-lg text-sm text-slate-300">{eq.notes}</div>}
        </div>

        <div className="card space-y-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2"><TrendingDown className="w-4 h-4 text-cyan-400" /> AI交換予測</h3>
          {prediction && (
            <>
              <div className={`p-4 rounded-lg border ${prediction.urgency === 'critical' ? 'bg-red-500/10 border-red-500/30' : prediction.urgency === 'high' ? 'bg-yellow-500/10 border-yellow-500/30' : prediction.urgency === 'medium' ? 'bg-blue-500/10 border-blue-500/30' : 'bg-slate-800/50 border-slate-700/50'}`}>
                <span className={`text-sm font-bold ${prediction.urgency === 'critical' ? 'text-red-400' : prediction.urgency === 'high' ? 'text-yellow-400' : prediction.urgency === 'medium' ? 'text-blue-400' : 'text-slate-300'}`}>
                  {prediction.urgency === 'critical' ? '緊急交換推奨' : prediction.urgency === 'high' ? '早期交換推奨' : prediction.urgency === 'medium' ? '計画的交換推奨' : '経過観察'}
                </span>
                <p className="text-2xl font-bold text-white mt-1">{prediction.predictedDate}</p>
                <p className="text-xs text-slate-400 mt-1">推定交換時期</p>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-400">信頼度</span>
                <div className="flex items-center gap-2">
                  <div className="w-20 h-1.5 bg-slate-700 rounded-full overflow-hidden"><div className="h-full bg-cyan-400 rounded-full" style={{ width: `${prediction.confidence * 100}%` }} /></div>
                  <span className="text-cyan-400 font-medium">{Math.round(prediction.confidence * 100)}%</span>
                </div>
              </div>
              <InfoRow label="データポイント数" value={String(prediction.dataPointsUsed)} />
              <InfoRow label="推定交換費用" value={`¥${prediction.estimatedCost.toLocaleString()}`} />
              <div className="space-y-2">
                <p className="text-xs text-slate-500 uppercase tracking-wider">判定根拠</p>
                {prediction.reasons.map((reason, idx) => (
                  <div key={idx} className="flex items-start gap-2 text-sm"><AlertTriangle className="w-3.5 h-3.5 text-yellow-500 mt-0.5 flex-shrink-0" /><span className="text-slate-300">{reason}</span></div>
                ))}
              </div>
              <div className="p-3 bg-cyan-500/5 rounded-lg border border-cyan-500/20">
                <p className="text-xs text-cyan-400">点検データが蓄積されるほど予測精度が向上します。現在 {prediction.dataPointsUsed} データポイントで分析中。</p>
              </div>
            </>
          )}
        </div>

        <div className="card space-y-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2"><Shield className="w-4 h-4 text-cyan-400" /> 点検情報</h3>
          <InfoRow label="前回点検" value={eq.lastInspectionDate || '未実施'} />
          <InfoRow label="次回点検" value={eq.nextInspectionDate || '未設定'} />
          <InfoRow label="点検間隔" value={`${eq.inspectionIntervalDays}日`} />
          <InfoRow label="点検回数" value={`${eqInspections.length}回`} />
          <InfoRow label="故障回数" value={`${eqFailures.length}回`} />
          {eqFailures.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs text-slate-500 uppercase tracking-wider">故障履歴</p>
              {eqFailures.map(f => (
                <div key={f.id} className="p-2 bg-red-500/5 rounded border border-red-500/20 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-red-400 font-medium">{f.date}</span>
                    <span className={`text-xs ${f.severity === 'critical' ? 'text-red-400' : f.severity === 'major' ? 'text-yellow-400' : 'text-slate-400'}`}>{f.severity}</span>
                  </div>
                  <p className="text-slate-300 text-xs mt-1">{f.description}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {conditionData.length >= 2 && (
        <div className="card">
          <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2"><TrendingDown className="w-4 h-4 text-cyan-400" /> コンディション推移</h3>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={conditionData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="date" tick={{ fill: '#94a3b8', fontSize: 12 }} />
              <YAxis domain={[0, 10]} tick={{ fill: '#94a3b8', fontSize: 12 }} />
              <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }} />
              <ReferenceLine y={3} stroke="#ef4444" strokeDasharray="3 3" label={{ value: '危険', fill: '#ef4444', fontSize: 10 }} />
              <ReferenceLine y={5} stroke="#f59e0b" strokeDasharray="3 3" label={{ value: '注意', fill: '#f59e0b', fontSize: 10 }} />
              <Line type="monotone" dataKey="condition" stroke="#06b6d4" strokeWidth={2} dot={{ fill: '#06b6d4', r: 4 }} name="コンディション" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2"><Clock className="w-4 h-4 text-cyan-400" /> 点検履歴</h3>
          <button onClick={() => setShowForm(!showForm)} className="btn-primary !py-2 !px-4 text-sm flex items-center gap-1.5"><Plus className="w-4 h-4" />点検記録を追加</button>
        </div>
        {showForm && <InspectionForm equipmentId={equipmentId} onClose={() => setShowForm(false)} />}
        {eqInspections.length === 0 ? <p className="text-slate-400 text-sm">点検履歴がありません</p> : (
          <div className="space-y-3">
            {eqInspections.map(ins => (
              <div key={ins.id} className="p-4 bg-slate-800/50 rounded-lg border border-slate-700/30">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <ResultIcon result={ins.result} />
                    <div><span className="text-sm font-medium text-white">{ins.date}</span><span className="text-xs text-slate-400 ml-2">{ins.inspector}</span></div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`badge text-xs ${ins.type === 'emergency' ? 'badge-red' : ins.type === 'routine' ? 'badge-cyan' : ins.type === 'repair' ? 'badge-yellow' : 'badge-green'}`}>
                      {ins.type === 'routine' ? '定期' : ins.type === 'emergency' ? '緊急' : ins.type === 'repair' ? '修理' : '交換'}
                    </span>
                    <span className="text-sm text-slate-300">状態: <span className="font-bold text-white">{ins.condition}</span>/10</span>
                  </div>
                </div>
                <p className="text-sm text-slate-300">{ins.findings}</p>
                {ins.actionTaken && <p className="text-sm text-slate-400 mt-1"><Wrench className="w-3.5 h-3.5 inline mr-1" />{ins.actionTaken}</p>}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (<div className="flex items-center justify-between text-sm"><span className="text-slate-400">{label}</span><span className="text-white font-medium">{value}</span></div>);
}

function ResultIcon({ result }: { result: string }) {
  if (result === 'pass') return <CheckCircle2 className="w-5 h-5 text-emerald-400" />;
  if (result === 'warning') return <AlertTriangle className="w-5 h-5 text-yellow-400" />;
  return <XCircle className="w-5 h-5 text-red-400" />;
}

function InspectionForm({ equipmentId, onClose }: { equipmentId: string; onClose: () => void }) {
  const { addInspection } = useStore();
  const [form, setForm] = useState({ inspector: '', type: 'routine' as InspectionRecord['type'], result: 'pass' as InspectionRecord['result'], findings: '', actionTaken: '', condition: 7 });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addInspection({ id: `ins-new-${Date.now()}`, equipmentId, date: '2026-03-13', ...form, photos: [], nextRecommendedDate: null });
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="p-4 bg-slate-800/80 rounded-lg border border-slate-600/50 mb-4 space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div><label className="block text-xs text-slate-400 mb-1">点検者名</label><input className="input-field" value={form.inspector} onChange={e => setForm(p => ({ ...p, inspector: e.target.value }))} placeholder="田中太郎" required /></div>
        <div><label className="block text-xs text-slate-400 mb-1">点検種別</label><select className="input-field" value={form.type} onChange={e => setForm(p => ({ ...p, type: e.target.value as InspectionRecord['type'] }))}><option value="routine">定期点検</option><option value="emergency">緊急点検</option><option value="repair">修理</option><option value="replacement">交換</option></select></div>
        <div><label className="block text-xs text-slate-400 mb-1">結果</label><select className="input-field" value={form.result} onChange={e => setForm(p => ({ ...p, result: e.target.value as InspectionRecord['result'] }))}><option value="pass">合格</option><option value="warning">注意</option><option value="fail">不合格</option></select></div>
        <div><label className="block text-xs text-slate-400 mb-1">コンディション (1-10)</label><input type="number" className="input-field" min={1} max={10} value={form.condition} onChange={e => setForm(p => ({ ...p, condition: Number(e.target.value) }))} /></div>
      </div>
      <div><label className="block text-xs text-slate-400 mb-1">所見</label><textarea className="input-field" rows={2} value={form.findings} onChange={e => setForm(p => ({ ...p, findings: e.target.value }))} placeholder="点検結果の詳細を入力..." required /></div>
      <div><label className="block text-xs text-slate-400 mb-1">対応内容</label><textarea className="input-field" rows={2} value={form.actionTaken} onChange={e => setForm(p => ({ ...p, actionTaken: e.target.value }))} placeholder="実施した対応を入力..." /></div>
      <div className="flex gap-3 justify-end">
        <button type="button" onClick={onClose} className="btn-secondary !py-2 text-sm">キャンセル</button>
        <button type="submit" className="btn-primary !py-2 text-sm">記録を保存</button>
      </div>
    </form>
  );
}
