'use client';

import { useCallCenterStore } from '@/lib/callcenter-store';
import {
  CENTER_STATUS_LABELS,
  CENTER_STATUS_COLORS,
} from '@/lib/callcenter-types';
import { inquiryTrendData } from '@/lib/callcenter-data';
import {
  Phone,
  Users,
  Clock,
  Star,
  MapPin,
  ArrowRight,
  Headphones,
  MessageSquare,
} from 'lucide-react';
import Link from 'next/link';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';

export default function CentersPage() {
  const { centers, agents, inquiries } = useCallCenterStore();

  const todayInquiries = inquiries.filter(
    (inq) => inq.createdAt.startsWith('2026-03-13')
  ).length;

  const activeAgents = agents.filter((a) => a.status !== 'offline').length;

  const avgResponseTime =
    centers.reduce((sum, c) => sum + c.responseTimeAvg, 0) / centers.length;

  const avgSatisfaction =
    centers.reduce((sum, c) => sum + c.satisfactionRate, 0) / centers.length;

  const statCards = [
    {
      icon: <MessageSquare className="w-5 h-5" />,
      label: '本日の問い合わせ',
      value: todayInquiries,
      suffix: '件',
      color: 'text-cyan-400',
      bg: 'bg-cyan-500/10',
    },
    {
      icon: <Users className="w-5 h-5" />,
      label: '稼働中エージェント',
      value: activeAgents,
      suffix: '名',
      color: 'text-emerald-400',
      bg: 'bg-emerald-500/10',
    },
    {
      icon: <Clock className="w-5 h-5" />,
      label: '平均応答時間',
      value: avgResponseTime.toFixed(1),
      suffix: '分',
      color: 'text-blue-400',
      bg: 'bg-blue-500/10',
    },
    {
      icon: <Star className="w-5 h-5" />,
      label: '顧客満足度',
      value: avgSatisfaction.toFixed(1),
      suffix: '%',
      color: 'text-yellow-400',
      bg: 'bg-yellow-500/10',
    },
  ];

  const chartColors = ['#06b6d4', '#8b5cf6', '#22c55e', '#f59e0b', '#ef4444', '#64748b'];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="section-title mb-0">コールセンターダッシュボード</h1>
          <p className="text-slate-400 text-sm mt-1">
            大吉不動産 全拠点の稼働状況
          </p>
        </div>
        <div className="flex items-center gap-2 text-sm text-slate-400">
          <Headphones className="w-4 h-4" />
          <span>全{centers.length}拠点</span>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat) => (
          <div key={stat.label} className="card">
            <div className="flex items-center gap-3">
              <div
                className={`w-10 h-10 rounded-lg ${stat.bg} flex items-center justify-center ${stat.color}`}
              >
                {stat.icon}
              </div>
              <div>
                <p className="text-2xl font-bold text-white">
                  {stat.value}
                  <span className="text-sm font-normal text-slate-400 ml-1">
                    {stat.suffix}
                  </span>
                </p>
                <p className="stat-label">{stat.label}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Center Cards Grid */}
      <div>
        <h2 className="text-lg font-bold text-white mb-4">各拠点の状況</h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {centers.map((center) => {
            const centerAgents = agents.filter(
              (a) => a.centerId === center.id
            );
            const activeCount = centerAgents.filter(
              (a) => a.status !== 'offline'
            ).length;
            const centerInquiries = inquiries.filter(
              (inq) =>
                inq.centerId === center.id &&
                inq.createdAt.startsWith('2026-03-13')
            ).length;

            return (
              <Link
                key={center.id}
                href={`/centers/${center.slug}`}
                className="card-hover group"
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="text-lg font-bold text-white group-hover:text-cyan-400 transition-colors">
                      {center.name}
                    </h3>
                    <div className="flex items-center gap-1.5 mt-1 text-sm text-slate-400">
                      <MapPin className="w-3.5 h-3.5" />
                      <span>{center.location}</span>
                    </div>
                  </div>
                  <span
                    className={`badge border ${CENTER_STATUS_COLORS[center.status]}`}
                  >
                    {CENTER_STATUS_LABELS[center.status]}
                  </span>
                </div>

                <p className="text-sm text-slate-400 mb-4 line-clamp-2">
                  {center.description}
                </p>

                <div className="grid grid-cols-2 gap-3 mb-4">
                  <div className="bg-slate-800/80 rounded-lg p-3">
                    <p className="text-xs text-slate-500">本日の問い合わせ</p>
                    <p className="text-lg font-bold text-white">
                      {centerInquiries}
                      <span className="text-xs text-slate-400 ml-1">件</span>
                    </p>
                  </div>
                  <div className="bg-slate-800/80 rounded-lg p-3">
                    <p className="text-xs text-slate-500">稼働エージェント</p>
                    <p className="text-lg font-bold text-white">
                      {activeCount}
                      <span className="text-xs text-slate-400 ml-1">
                        / {centerAgents.length}名
                      </span>
                    </p>
                  </div>
                  <div className="bg-slate-800/80 rounded-lg p-3">
                    <p className="text-xs text-slate-500">平均応答時間</p>
                    <p className="text-lg font-bold text-white">
                      {center.responseTimeAvg}
                      <span className="text-xs text-slate-400 ml-1">分</span>
                    </p>
                  </div>
                  <div className="bg-slate-800/80 rounded-lg p-3">
                    <p className="text-xs text-slate-500">満足度</p>
                    <p className="text-lg font-bold text-white">
                      {center.satisfactionRate}
                      <span className="text-xs text-slate-400 ml-1">%</span>
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5 mb-3">
                  {center.specialties.map((s) => (
                    <span
                      key={s}
                      className="text-xs px-2 py-0.5 rounded bg-slate-700/50 text-slate-300"
                    >
                      {s}
                    </span>
                  ))}
                </div>

                <div className="flex items-center gap-2 text-sm text-cyan-400 opacity-0 group-hover:opacity-100 transition-opacity">
                  <span>詳細を見る</span>
                  <ArrowRight className="w-4 h-4" />
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Inquiry Trend Chart */}
      <div className="card">
        <h3 className="text-lg font-bold text-white mb-4">
          問い合わせ種別トレンド（過去7日間）
        </h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={inquiryTrendData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
            <XAxis
              dataKey="day"
              tick={{ fill: '#94a3b8', fontSize: 12 }}
              axisLine={{ stroke: '#334155' }}
            />
            <YAxis
              tick={{ fill: '#94a3b8', fontSize: 12 }}
              axisLine={{ stroke: '#334155' }}
            />
            <Tooltip
              contentStyle={{
                background: '#1e293b',
                border: '1px solid #334155',
                borderRadius: '8px',
                color: '#f1f5f9',
              }}
            />
            <Legend
              wrapperStyle={{ fontSize: '12px', color: '#94a3b8' }}
            />
            <Bar dataKey="購入" stackId="a" fill={chartColors[0]} radius={[0, 0, 0, 0]} />
            <Bar dataKey="売却" stackId="a" fill={chartColors[1]} />
            <Bar dataKey="賃貸" stackId="a" fill={chartColors[2]} />
            <Bar dataKey="相談" stackId="a" fill={chartColors[3]} />
            <Bar dataKey="クレーム" stackId="a" fill={chartColors[4]} />
            <Bar dataKey="その他" stackId="a" fill={chartColors[5]} radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
