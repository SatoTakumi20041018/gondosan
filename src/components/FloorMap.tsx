'use client';

import { useStore } from '@/lib/store';
import { floors } from '@/lib/mock-data';
import { STATUS_COLORS, CATEGORY_LABELS, STATUS_LABELS, Equipment } from '@/lib/types';
import { useRouter } from 'next/navigation';

const ROOM_COLORS: Record<string, string> = {
  guest: '#1e3a5f', common: '#1e3a4f', mechanical: '#2d1f3d',
  kitchen: '#3d2f1f', office: '#1f3d2d', lobby: '#1e3a4f', corridor: '#151f2e',
};

export default function FloorMap() {
  const { selectedFloor, equipment, setSelectedEquipmentId } = useStore();
  const router = useRouter();
  const floor = floors.find(f => f.number === selectedFloor);
  if (!floor) return null;
  const floorEquipment = equipment.filter(eq => eq.location.floor === selectedFloor);

  const handleClick = (eq: Equipment) => {
    setSelectedEquipmentId(eq.id);
    router.push(`/equipment/${eq.id}`);
  };

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold text-white">{floor.name}</h2>
        <div className="flex gap-4">
          {Object.entries(STATUS_LABELS).map(([key, label]) => (
            <div key={key} className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: STATUS_COLORS[key as keyof typeof STATUS_COLORS] }} />
              <span className="text-xs text-slate-400">{label}</span>
            </div>
          ))}
        </div>
      </div>
      <svg viewBox="0 0 100 72" className="w-full rounded-lg border border-slate-700/50" style={{ background: '#0c1220' }}>
        {Array.from({ length: 20 }).map((_, i) => (
          <line key={`v${i}`} x1={i * 5} y1={0} x2={i * 5} y2={72} stroke="#1a2332" strokeWidth="0.1" />
        ))}
        {Array.from({ length: 15 }).map((_, i) => (
          <line key={`h${i}`} x1={0} y1={i * 5} x2={100} y2={i * 5} stroke="#1a2332" strokeWidth="0.1" />
        ))}
        {floor.rooms.map(room => (
          <g key={room.id}>
            <rect x={room.x} y={room.y} width={room.width} height={room.height}
              fill={ROOM_COLORS[room.type] || '#1e293b'} stroke="#334155" strokeWidth="0.3" rx="0.5" className="room-cell" />
            <text x={room.x + room.width / 2} y={room.y + room.height / 2} textAnchor="middle"
              dominantBaseline="middle" fill="#64748b" fontSize="2.2" fontWeight="500">{room.name}</text>
          </g>
        ))}
        {floorEquipment.map(eq => (
          <g key={eq.id} onClick={() => handleClick(eq)} className="equipment-dot cursor-pointer">
            {(eq.status === 'warning' || eq.status === 'replace_soon') && (
              <circle cx={eq.location.x} cy={eq.location.y} r="2.5" fill="none"
                stroke={STATUS_COLORS[eq.status]} strokeWidth="0.2" opacity="0.5">
                <animate attributeName="r" values="1.5;3;1.5" dur="2s" repeatCount="indefinite" />
                <animate attributeName="opacity" values="0.5;0;0.5" dur="2s" repeatCount="indefinite" />
              </circle>
            )}
            <circle cx={eq.location.x} cy={eq.location.y} r="1.5"
              fill={STATUS_COLORS[eq.status]} stroke="#0f172a" strokeWidth="0.3" />
            <title>{`${eq.name} [${CATEGORY_LABELS[eq.category]}] - ${STATUS_LABELS[eq.status]}`}</title>
          </g>
        ))}
      </svg>
      <div className="mt-4 space-y-2">
        <p className="text-sm text-slate-400">この階の設備: <span className="text-white font-semibold">{floorEquipment.length}台</span></p>
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-2">
          {floorEquipment.map(eq => (
            <button key={eq.id} onClick={() => handleClick(eq)}
              className="flex items-center gap-2 px-3 py-2 bg-slate-800/50 rounded-lg hover:bg-slate-700/50 transition-all text-left group">
              <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: STATUS_COLORS[eq.status] }} />
              <div className="min-w-0">
                <p className="text-sm text-slate-200 truncate group-hover:text-cyan-400 transition-colors">{eq.name}</p>
                <p className="text-xs text-slate-500">{CATEGORY_LABELS[eq.category]}</p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
