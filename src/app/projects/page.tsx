'use client';

import { useState, useMemo } from 'react';
import { useCallCenterStore } from '@/lib/callcenter-store';
import {
  PROJECT_TYPE_LABELS,
  PROJECT_STATUS_LABELS,
  PROJECT_STATUS_COLORS,
  ProjectType,
  ProjectStatus,
} from '@/lib/callcenter-types';
import {
  FolderKanban,
  MapPin,
  Calendar,
  MessageSquare,
  Banknote,
  Filter,
  Building,
  Home,
  Landmark,
  TrendingUp,
} from 'lucide-react';

const PROJECT_TYPE_ICONS: Record<ProjectType, React.ReactNode> = {
  residential: <Home className="w-5 h-5" />,
  commercial: <Building className="w-5 h-5" />,
  land: <Landmark className="w-5 h-5" />,
  investment: <TrendingUp className="w-5 h-5" />,
};

const PROJECT_TYPE_COLORS: Record<ProjectType, string> = {
  residential: 'text-emerald-400 bg-emerald-500/10',
  commercial: 'text-purple-400 bg-purple-500/10',
  land: 'text-amber-400 bg-amber-500/10',
  investment: 'text-cyan-400 bg-cyan-500/10',
};

const STATUS_PROGRESS: Record<ProjectStatus, number> = {
  planning: 15,
  active: 60,
  completed: 100,
  on_hold: 35,
};

const STATUS_PROGRESS_COLORS: Record<ProjectStatus, string> = {
  planning: 'bg-blue-500',
  active: 'bg-green-500',
  completed: 'bg-slate-400',
  on_hold: 'bg-yellow-500',
};

export default function ProjectsPage() {
  const { projects } = useCallCenterStore();

  const [filterType, setFilterType] = useState<ProjectType | 'all'>('all');
  const [filterStatus, setFilterStatus] = useState<ProjectStatus | 'all'>('all');

  const filtered = useMemo(() => {
    let result = [...projects];
    if (filterType !== 'all') result = result.filter((p) => p.type === filterType);
    if (filterStatus !== 'all') result = result.filter((p) => p.status === filterStatus);
    return result;
  }, [projects, filterType, filterStatus]);

  const totalBudget = projects.reduce((sum, p) => {
    const num = parseFloat(p.budget.replace(/[^\d.]/g, ''));
    return sum + (isNaN(num) ? 0 : num);
  }, 0);

  const activeCount = projects.filter((p) => p.status === 'active').length;
  const totalInquiries = projects.reduce((sum, p) => sum + p.inquiryCount, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="section-title mb-0">物件プロジェクト</h1>
        <p className="text-slate-400 text-sm mt-1">
          大吉不動産の開発・販売プロジェクト一覧
        </p>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-cyan-500/10 flex items-center justify-center text-cyan-400">
              <FolderKanban className="w-5 h-5" />
            </div>
            <div>
              <p className="text-2xl font-bold text-white">{projects.length}</p>
              <p className="stat-label">全プロジェクト</p>
            </div>
          </div>
        </div>
        <div className="card">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-400">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <p className="text-2xl font-bold text-white">{activeCount}</p>
              <p className="stat-label">進行中</p>
            </div>
          </div>
        </div>
        <div className="card">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-yellow-500/10 flex items-center justify-center text-yellow-400">
              <Banknote className="w-5 h-5" />
            </div>
            <div>
              <p className="text-2xl font-bold text-white">{totalBudget}</p>
              <p className="stat-label">総予算（億円）</p>
            </div>
          </div>
        </div>
        <div className="card">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-400">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <p className="text-2xl font-bold text-white">{totalInquiries}</p>
              <p className="stat-label">総問い合わせ数</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="flex items-center gap-2 mb-3">
          <Filter className="w-4 h-4 text-slate-400" />
          <span className="text-sm font-medium text-slate-300">フィルター</span>
        </div>
        <div className="grid grid-cols-2 gap-3 max-w-md">
          <div>
            <label className="text-xs text-slate-500 mb-1 block">物件タイプ</label>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value as ProjectType | 'all')}
              className="input-field text-sm py-2"
            >
              <option value="all">すべて</option>
              {Object.entries(PROJECT_TYPE_LABELS).map(([key, label]) => (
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
              onChange={(e) => setFilterStatus(e.target.value as ProjectStatus | 'all')}
              className="input-field text-sm py-2"
            >
              <option value="all">すべて</option>
              {Object.entries(PROJECT_STATUS_LABELS).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Results Count */}
      <p className="text-sm text-slate-400">{filtered.length}件のプロジェクト</p>

      {/* Project Cards Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {filtered.map((project) => (
          <div key={project.id} className="card hover:border-slate-600/50 transition-all">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-lg flex items-center justify-center ${PROJECT_TYPE_COLORS[project.type]}`}
                >
                  {PROJECT_TYPE_ICONS[project.type]}
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">{project.name}</h3>
                  <span className="text-xs text-slate-400">
                    {PROJECT_TYPE_LABELS[project.type]}
                  </span>
                </div>
              </div>
              <span
                className={`badge border ${PROJECT_STATUS_COLORS[project.status]}`}
              >
                {PROJECT_STATUS_LABELS[project.status]}
              </span>
            </div>

            <p className="text-sm text-slate-400 mb-4">{project.description}</p>

            <div className="space-y-3 mb-4">
              <div className="flex items-center gap-2 text-sm text-slate-300">
                <MapPin className="w-3.5 h-3.5 text-slate-500" />
                <span>{project.location}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-slate-300">
                <Banknote className="w-3.5 h-3.5 text-slate-500" />
                <span>予算: {project.budget}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-slate-300">
                <MessageSquare className="w-3.5 h-3.5 text-slate-500" />
                <span>問い合わせ: {project.inquiryCount}件</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-slate-300">
                <Calendar className="w-3.5 h-3.5 text-slate-500" />
                <span>
                  {project.startDate} 〜 {project.expectedCompletion}
                </span>
              </div>
            </div>

            {/* Progress Bar */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs text-slate-500">進捗</span>
                <span className="text-xs text-slate-400">
                  {STATUS_PROGRESS[project.status]}%
                </span>
              </div>
              <div className="w-full h-2 bg-slate-700 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${STATUS_PROGRESS_COLORS[project.status]}`}
                  style={{ width: `${STATUS_PROGRESS[project.status]}%` }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="card flex flex-col items-center justify-center py-12">
          <FolderKanban className="w-12 h-12 text-slate-600 mb-3" />
          <p className="text-slate-400">該当するプロジェクトがありません</p>
        </div>
      )}
    </div>
  );
}
