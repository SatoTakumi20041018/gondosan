'use client';

import React, { useState, useMemo } from 'react';
import { useCallCenterStore } from '@/lib/callcenter-store';
import {
  INQUIRY_TYPE_LABELS,
  INQUIRY_STATUS_LABELS,
  INQUIRY_PRIORITY_LABELS,
  INQUIRY_STATUS_COLORS,
  INQUIRY_TYPE_COLORS,
  INQUIRY_PRIORITY_COLORS,
  InquiryType,
  InquiryStatus,
  InquiryPriority,
} from '@/lib/callcenter-types';
import {
  MessageSquare,
  Filter,
  ChevronDown,
  ChevronUp,
  Phone,
  Mail,
  User,
  Calendar,
  Building2,
  ArrowUpDown,
  AlertCircle,
} from 'lucide-react';

type SortField = 'createdAt' | 'priority' | 'status' | 'customerName';
type SortDir = 'asc' | 'desc';

const priorityOrder: Record<InquiryPriority, number> = {
  urgent: 0,
  high: 1,
  medium: 2,
  low: 3,
};

const statusOrder: Record<InquiryStatus, number> = {
  escalated: 0,
  new: 1,
  in_progress: 2,
  resolved: 3,
};

export default function ContactPage() {
  const { inquiries, agents, centers } = useCallCenterStore();

  const [filterType, setFilterType] = useState<InquiryType | 'all'>('all');
  const [filterStatus, setFilterStatus] = useState<InquiryStatus | 'all'>('all');
  const [filterPriority, setFilterPriority] = useState<InquiryPriority | 'all'>('all');
  const [filterCenter, setFilterCenter] = useState<string>('all');
  const [sortField, setSortField] = useState<SortField>('createdAt');
  const [sortDir, setSortDir] = useState<SortDir>('desc');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    let result = [...inquiries];

    if (filterType !== 'all') result = result.filter((i) => i.type === filterType);
    if (filterStatus !== 'all') result = result.filter((i) => i.status === filterStatus);
    if (filterPriority !== 'all') result = result.filter((i) => i.priority === filterPriority);
    if (filterCenter !== 'all') result = result.filter((i) => i.centerId === filterCenter);

    result.sort((a, b) => {
      let cmp = 0;
      switch (sortField) {
        case 'createdAt':
          cmp = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
          break;
        case 'priority':
          cmp = priorityOrder[a.priority] - priorityOrder[b.priority];
          break;
        case 'status':
          cmp = statusOrder[a.status] - statusOrder[b.status];
          break;
        case 'customerName':
          cmp = a.customerName.localeCompare(b.customerName, 'ja');
          break;
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });

    return result;
  }, [inquiries, filterType, filterStatus, filterPriority, filterCenter, sortField, sortDir]);

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir('desc');
    }
  };

  const SortIcon = ({ field }: { field: SortField }) => (
    <ArrowUpDown
      className={`w-3.5 h-3.5 ml-1 inline-block ${
        sortField === field ? 'text-cyan-400' : 'text-slate-600'
      }`}
    />
  );

  const statusCounts = {
    all: inquiries.length,
    new: inquiries.filter((i) => i.status === 'new').length,
    in_progress: inquiries.filter((i) => i.status === 'in_progress').length,
    escalated: inquiries.filter((i) => i.status === 'escalated').length,
    resolved: inquiries.filter((i) => i.status === 'resolved').length,
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="section-title mb-0">お問い合わせ管理</h1>
        <p className="text-slate-400 text-sm mt-1">
          全拠点の問い合わせを一括管理
        </p>
      </div>

      {/* Status Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        {[
          { key: 'all' as const, label: '全件', count: statusCounts.all, color: 'text-white', bg: 'bg-slate-700/50' },
          { key: 'new' as const, label: '新規', count: statusCounts.new, color: 'text-blue-400', bg: 'bg-blue-500/10' },
          { key: 'in_progress' as const, label: '対応中', count: statusCounts.in_progress, color: 'text-yellow-400', bg: 'bg-yellow-500/10' },
          { key: 'escalated' as const, label: 'エスカレーション', count: statusCounts.escalated, color: 'text-red-400', bg: 'bg-red-500/10' },
          { key: 'resolved' as const, label: '解決済み', count: statusCounts.resolved, color: 'text-green-400', bg: 'bg-green-500/10' },
        ].map((item) => (
          <button
            key={item.key}
            onClick={() => setFilterStatus(item.key)}
            className={`card text-left transition-all ${
              filterStatus === item.key ? 'border-cyan-500/50 ring-1 ring-cyan-500/20' : ''
            }`}
          >
            <p className={`text-2xl font-bold ${item.color}`}>{item.count}</p>
            <p className="text-xs text-slate-400 mt-1">{item.label}</p>
          </button>
        ))}
      </div>

      {/* Filter Bar */}
      <div className="card">
        <div className="flex items-center gap-2 mb-3">
          <Filter className="w-4 h-4 text-slate-400" />
          <span className="text-sm font-medium text-slate-300">フィルター</span>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label className="text-xs text-slate-500 mb-1 block">種別</label>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value as InquiryType | 'all')}
              className="input-field text-sm py-2"
            >
              <option value="all">すべて</option>
              {Object.entries(INQUIRY_TYPE_LABELS).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs text-slate-500 mb-1 block">ステータス</label>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as InquiryStatus | 'all')}
              className="input-field text-sm py-2"
            >
              <option value="all">すべて</option>
              {Object.entries(INQUIRY_STATUS_LABELS).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs text-slate-500 mb-1 block">優先度</label>
            <select
              value={filterPriority}
              onChange={(e) => setFilterPriority(e.target.value as InquiryPriority | 'all')}
              className="input-field text-sm py-2"
            >
              <option value="all">すべて</option>
              {Object.entries(INQUIRY_PRIORITY_LABELS).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs text-slate-500 mb-1 block">拠点</label>
            <select
              value={filterCenter}
              onChange={(e) => setFilterCenter(e.target.value)}
              className="input-field text-sm py-2"
            >
              <option value="all">すべて</option>
              {centers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-400">
          {filtered.length}件の問い合わせ
        </p>
      </div>

      {/* Inquiry Table */}
      <div className="card p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-700/50 bg-slate-800/30">
                <th
                  className="text-left py-3 px-4 text-slate-400 font-medium cursor-pointer hover:text-slate-200 transition-colors"
                  onClick={() => toggleSort('customerName')}
                >
                  顧客名 <SortIcon field="customerName" />
                </th>
                <th className="text-left py-3 px-4 text-slate-400 font-medium">
                  件名
                </th>
                <th className="text-left py-3 px-4 text-slate-400 font-medium">
                  種別
                </th>
                <th
                  className="text-left py-3 px-4 text-slate-400 font-medium cursor-pointer hover:text-slate-200 transition-colors"
                  onClick={() => toggleSort('status')}
                >
                  ステータス <SortIcon field="status" />
                </th>
                <th
                  className="text-left py-3 px-4 text-slate-400 font-medium cursor-pointer hover:text-slate-200 transition-colors"
                  onClick={() => toggleSort('priority')}
                >
                  優先度 <SortIcon field="priority" />
                </th>
                <th className="text-left py-3 px-4 text-slate-400 font-medium">
                  担当
                </th>
                <th
                  className="text-left py-3 px-4 text-slate-400 font-medium cursor-pointer hover:text-slate-200 transition-colors"
                  onClick={() => toggleSort('createdAt')}
                >
                  受付日時 <SortIcon field="createdAt" />
                </th>
                <th className="py-3 px-4" />
              </tr>
            </thead>
            <tbody>
              {filtered.map((inq) => {
                const assignedAgent = inq.assignedTo
                  ? agents.find((a) => a.id === inq.assignedTo)
                  : null;
                const center = centers.find((c) => c.id === inq.centerId);
                const isExpanded = expandedId === inq.id;

                return (
                  <React.Fragment key={inq.id}>
                    <tr
                      className={`border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors cursor-pointer ${
                        isExpanded ? 'bg-slate-800/20' : ''
                      }`}
                      onClick={() =>
                        setExpandedId(isExpanded ? null : inq.id)
                      }
                    >
                      <td className="py-3 px-4 text-white font-medium">
                        {inq.customerName}
                      </td>
                      <td className="py-3 px-4 text-slate-300 max-w-[180px] truncate">
                        {inq.subject}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`badge border ${INQUIRY_TYPE_COLORS[inq.type]}`}
                        >
                          {INQUIRY_TYPE_LABELS[inq.type]}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`badge border ${INQUIRY_STATUS_COLORS[inq.status]}`}
                        >
                          {INQUIRY_STATUS_LABELS[inq.status]}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`badge border ${INQUIRY_PRIORITY_COLORS[inq.priority]}`}
                        >
                          {INQUIRY_PRIORITY_LABELS[inq.priority]}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-300">
                        {assignedAgent ? assignedAgent.name : (
                          <span className="text-slate-500">未割当</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-slate-500 text-xs whitespace-nowrap">
                        {new Date(inq.createdAt).toLocaleString('ja-JP', {
                          month: 'numeric',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>
                      <td className="py-3 px-4">
                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4 text-slate-500" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-slate-500" />
                        )}
                      </td>
                    </tr>
                    {isExpanded && (
                      <tr className="bg-slate-800/10">
                        <td colSpan={8} className="px-4 py-4">
                          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                            <div className="space-y-3">
                              <div>
                                <p className="text-xs text-slate-500 mb-1">詳細内容</p>
                                <p className="text-sm text-slate-300">
                                  {inq.description}
                                </p>
                              </div>
                              <div className="flex flex-wrap gap-4">
                                <div className="flex items-center gap-1.5 text-sm text-slate-400">
                                  <Phone className="w-3.5 h-3.5" />
                                  <span>{inq.phone}</span>
                                </div>
                                <div className="flex items-center gap-1.5 text-sm text-slate-400">
                                  <Mail className="w-3.5 h-3.5" />
                                  <span>{inq.email}</span>
                                </div>
                              </div>
                            </div>
                            <div className="space-y-3">
                              <div className="flex flex-wrap gap-4">
                                <div className="flex items-center gap-1.5 text-sm text-slate-400">
                                  <Building2 className="w-3.5 h-3.5" />
                                  <span>拠点: {center?.name || '不明'}</span>
                                </div>
                                <div className="flex items-center gap-1.5 text-sm text-slate-400">
                                  <User className="w-3.5 h-3.5" />
                                  <span>
                                    担当: {assignedAgent?.name || '未割当'}
                                  </span>
                                </div>
                              </div>
                              <div className="flex flex-wrap gap-4">
                                <div className="flex items-center gap-1.5 text-sm text-slate-400">
                                  <Calendar className="w-3.5 h-3.5" />
                                  <span>
                                    受付:{' '}
                                    {new Date(inq.createdAt).toLocaleString('ja-JP')}
                                  </span>
                                </div>
                                <div className="flex items-center gap-1.5 text-sm text-slate-400">
                                  <Calendar className="w-3.5 h-3.5" />
                                  <span>
                                    更新:{' '}
                                    {new Date(inq.updatedAt).toLocaleString('ja-JP')}
                                  </span>
                                </div>
                              </div>
                              {inq.projectId && (
                                <div className="flex items-center gap-1.5 text-sm text-cyan-400">
                                  <AlertCircle className="w-3.5 h-3.5" />
                                  <span>関連プロジェクトあり</span>
                                </div>
                              )}
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12">
            <MessageSquare className="w-12 h-12 text-slate-600 mb-3" />
            <p className="text-slate-400">該当する問い合わせがありません</p>
          </div>
        )}
      </div>
    </div>
  );
}
