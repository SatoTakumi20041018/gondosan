'use client';

import { useParams } from 'next/navigation';
import { useCallCenterStore } from '@/lib/callcenter-store';
import {
  CENTER_STATUS_LABELS,
  CENTER_STATUS_COLORS,
  INQUIRY_STATUS_LABELS,
  INQUIRY_STATUS_COLORS,
  INQUIRY_TYPE_LABELS,
  INQUIRY_TYPE_COLORS,
  INQUIRY_PRIORITY_LABELS,
  INQUIRY_PRIORITY_COLORS,
  AGENT_ROLE_LABELS,
  AGENT_AVAILABILITY_LABELS,
  AGENT_AVAILABILITY_COLORS,
} from '@/lib/callcenter-types';
import { centerPerformanceData } from '@/lib/callcenter-data';
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  Users,
  Star,
  ArrowLeft,
  UserCircle,
  MessageSquare,
  TrendingUp,
  BarChart3,
} from 'lucide-react';
import Link from 'next/link';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

export default function CenterDetailPage() {
  const params = useParams();
  const slug = params.slug as string;
  const { centers, agents, inquiries } = useCallCenterStore();

  const center = centers.find((c) => c.slug === slug);

  if (!center) {
    return (
      <div className="flex flex-col items-center justify-center h-96">
        <p className="text-slate-400 text-lg mb-4">コールセンターが見つかりません</p>
        <Link href="/centers" className="btn-primary">
          一覧に戻る
        </Link>
      </div>
    );
  }

  const centerAgents = agents.filter((a) => a.centerId === center.id);
  const centerInquiries = inquiries
    .filter((inq) => inq.centerId === center.id)
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

  const inquiryByStatus = centerInquiries.reduce(
    (acc, inq) => {
      acc[inq.status] = (acc[inq.status] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>
  );

  const statusPieData = Object.entries(inquiryByStatus).map(([key, value]) => ({
    name: INQUIRY_STATUS_LABELS[key as keyof typeof INQUIRY_STATUS_LABELS],
    value,
  }));

  const pieColors = ['#3b82f6', '#f59e0b', '#22c55e', '#ef4444'];

  const centerNameMap: Record<string, string> = {
    'center-1': '東京',
    'center-2': '大阪',
    'center-3': '名古屋',
    'center-4': '福岡',
  };

  const centerKey = centerNameMap[center.id];
  const performanceData = centerKey
    ? centerPerformanceData.map((d) => ({
        month: d.month,
        問い合わせ数: (d as Record<string, unknown>)[centerKey] as number,
      }))
    : [];

  const availabilityDotColor: Record<string, string> = {
    available: 'bg-green-400',
    busy: 'bg-yellow-400',
    offline: 'bg-slate-500',
  };

  return (
    <div className="space-y-6">
      {/* Back Link */}
      <Link
        href="/centers"
        className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-cyan-400 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        コールセンター一覧に戻る
      </Link>

      {/* Center Header */}
      <div className="card">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-2xl font-bold text-white">{center.name}</h1>
              <span
                className={`badge border ${CENTER_STATUS_COLORS[center.status]}`}
              >
                {CENTER_STATUS_LABELS[center.status]}
              </span>
            </div>
            <p className="text-slate-400 mb-4">{center.description}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex items-center gap-2 text-sm text-slate-300">
                <MapPin className="w-4 h-4 text-slate-500" />
                <span>{center.address}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-slate-300">
                <Phone className="w-4 h-4 text-slate-500" />
                <span>{center.phone}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-slate-300">
                <Mail className="w-4 h-4 text-slate-500" />
                <span>{center.email}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-slate-300">
                <Clock className="w-4 h-4 text-slate-500" />
                <span>営業時間: {center.operatingHours}</span>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 lg:w-80">
            <div className="bg-slate-800/80 rounded-lg p-3 text-center">
              <p className="text-2xl font-bold text-cyan-400">{center.monthlyInquiries}</p>
              <p className="text-xs text-slate-500 mt-1">月間問い合わせ</p>
            </div>
            <div className="bg-slate-800/80 rounded-lg p-3 text-center">
              <p className="text-2xl font-bold text-emerald-400">{center.satisfactionRate}%</p>
              <p className="text-xs text-slate-500 mt-1">顧客満足度</p>
            </div>
            <div className="bg-slate-800/80 rounded-lg p-3 text-center">
              <p className="text-2xl font-bold text-blue-400">{center.responseTimeAvg}分</p>
              <p className="text-xs text-slate-500 mt-1">平均応答時間</p>
            </div>
            <div className="bg-slate-800/80 rounded-lg p-3 text-center">
              <p className="text-2xl font-bold text-yellow-400">{centerAgents.length}名</p>
              <p className="text-xs text-slate-500 mt-1">在籍エージェント</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Agent List */}
        <div className="card">
          <div className="flex items-center gap-2 mb-4">
            <Users className="w-5 h-5 text-cyan-400" />
            <h2 className="text-lg font-bold text-white">エージェント一覧</h2>
          </div>
          <div className="space-y-3">
            {centerAgents.map((agent) => (
              <div
                key={agent.id}
                className="flex items-center justify-between p-3 rounded-lg bg-slate-800/50 hover:bg-slate-700/50 transition-all"
              >
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <UserCircle className="w-10 h-10 text-slate-500" />
                    <div
                      className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-slate-800 ${availabilityDotColor[agent.status]}`}
                    />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white">{agent.name}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-xs text-slate-400">
                        {AGENT_ROLE_LABELS[agent.role]}
                      </span>
                      <span
                        className={`badge text-[10px] border ${AGENT_AVAILABILITY_COLORS[agent.status]}`}
                      >
                        {AGENT_AVAILABILITY_LABELS[agent.status]}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="flex items-center gap-1 text-sm text-slate-300">
                    <Star className="w-3.5 h-3.5 text-yellow-400" />
                    <span>{agent.satisfactionRate}%</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    対応: {agent.inquiriesHandled}件
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Performance Charts */}
        <div className="space-y-6">
          <div className="card">
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp className="w-5 h-5 text-cyan-400" />
              <h2 className="text-lg font-bold text-white">月次推移</h2>
            </div>
            {performanceData.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={performanceData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis
                    dataKey="month"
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
                  <Line
                    type="monotone"
                    dataKey="問い合わせ数"
                    stroke="#06b6d4"
                    strokeWidth={2}
                    dot={{ fill: '#06b6d4', r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-slate-400 text-sm">データがありません</p>
            )}
          </div>

          <div className="card">
            <div className="flex items-center gap-2 mb-4">
              <BarChart3 className="w-5 h-5 text-cyan-400" />
              <h2 className="text-lg font-bold text-white">ステータス別問い合わせ</h2>
            </div>
            {statusPieData.length > 0 ? (
              <>
                <ResponsiveContainer width="100%" height={180}>
                  <PieChart>
                    <Pie
                      data={statusPieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={70}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {statusPieData.map((_, idx) => (
                        <Cell
                          key={idx}
                          fill={pieColors[idx % pieColors.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        background: '#1e293b',
                        border: '1px solid #334155',
                        borderRadius: '8px',
                        color: '#f1f5f9',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="flex flex-wrap gap-3 mt-2 justify-center">
                  {statusPieData.map((d, idx) => (
                    <div key={d.name} className="flex items-center gap-1.5">
                      <div
                        className="w-2.5 h-2.5 rounded-full"
                        style={{
                          backgroundColor: pieColors[idx % pieColors.length],
                        }}
                      />
                      <span className="text-xs text-slate-400">
                        {d.name}: {d.value}
                      </span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <p className="text-slate-400 text-sm">データがありません</p>
            )}
          </div>
        </div>
      </div>

      {/* Recent Inquiries Table */}
      <div className="card">
        <div className="flex items-center gap-2 mb-4">
          <MessageSquare className="w-5 h-5 text-cyan-400" />
          <h2 className="text-lg font-bold text-white">最近の問い合わせ</h2>
        </div>
        {centerInquiries.length === 0 ? (
          <p className="text-slate-400 text-sm">問い合わせはありません</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-700/50">
                  <th className="text-left py-3 px-3 text-slate-400 font-medium">
                    顧客名
                  </th>
                  <th className="text-left py-3 px-3 text-slate-400 font-medium">
                    件名
                  </th>
                  <th className="text-left py-3 px-3 text-slate-400 font-medium">
                    種別
                  </th>
                  <th className="text-left py-3 px-3 text-slate-400 font-medium">
                    ステータス
                  </th>
                  <th className="text-left py-3 px-3 text-slate-400 font-medium">
                    優先度
                  </th>
                  <th className="text-left py-3 px-3 text-slate-400 font-medium">
                    担当
                  </th>
                  <th className="text-left py-3 px-3 text-slate-400 font-medium">
                    日時
                  </th>
                </tr>
              </thead>
              <tbody>
                {centerInquiries.map((inq) => {
                  const assignedAgent = inq.assignedTo
                    ? agents.find((a) => a.id === inq.assignedTo)
                    : null;
                  return (
                    <tr
                      key={inq.id}
                      className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors"
                    >
                      <td className="py-3 px-3 text-white font-medium">
                        {inq.customerName}
                      </td>
                      <td className="py-3 px-3 text-slate-300 max-w-[200px] truncate">
                        {inq.subject}
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={`badge border ${INQUIRY_TYPE_COLORS[inq.type]}`}
                        >
                          {INQUIRY_TYPE_LABELS[inq.type]}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={`badge border ${INQUIRY_STATUS_COLORS[inq.status]}`}
                        >
                          {INQUIRY_STATUS_LABELS[inq.status]}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={`badge border ${INQUIRY_PRIORITY_COLORS[inq.priority]}`}
                        >
                          {INQUIRY_PRIORITY_LABELS[inq.priority]}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-slate-300">
                        {assignedAgent ? assignedAgent.name : '未割当'}
                      </td>
                      <td className="py-3 px-3 text-slate-500 text-xs whitespace-nowrap">
                        {new Date(inq.createdAt).toLocaleString('ja-JP', {
                          month: 'numeric',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
