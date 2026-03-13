// ===== コールセンター管理システム 型定義 =====

export type CenterStatus = 'active' | 'inactive' | 'maintenance';
export type InquiryType = 'purchase' | 'sale' | 'rental' | 'consultation' | 'complaint' | 'other';
export type InquiryStatus = 'new' | 'in_progress' | 'resolved' | 'escalated';
export type InquiryPriority = 'low' | 'medium' | 'high' | 'urgent';
export type AgentRole = 'agent' | 'supervisor' | 'manager';
export type AgentAvailability = 'available' | 'busy' | 'offline';
export type ProjectType = 'residential' | 'commercial' | 'land' | 'investment';
export type ProjectStatus = 'planning' | 'active' | 'completed' | 'on_hold';

export interface CallCenter {
  id: string;
  slug: string;
  name: string;
  location: string;
  address: string;
  phone: string;
  email: string;
  operatingHours: string;
  agentCount: number;
  status: CenterStatus;
  specialties: string[];
  description: string;
  monthlyInquiries: number;
  satisfactionRate: number;
  responseTimeAvg: number; // minutes
}

export interface CallAgent {
  id: string;
  name: string;
  centerId: string;
  role: AgentRole;
  specialties: string[];
  inquiriesHandled: number;
  satisfactionRate: number;
  avgResponseTime: number; // minutes
  status: AgentAvailability;
}

export interface Inquiry {
  id: string;
  customerName: string;
  phone: string;
  email: string;
  type: InquiryType;
  status: InquiryStatus;
  priority: InquiryPriority;
  subject: string;
  description: string;
  assignedTo: string | null;
  centerId: string;
  createdAt: string;
  updatedAt: string;
  projectId: string | null;
}

export interface RealEstateProject {
  id: string;
  name: string;
  type: ProjectType;
  status: ProjectStatus;
  location: string;
  budget: string;
  description: string;
  inquiryCount: number;
  startDate: string;
  expectedCompletion: string;
}

// ===== ラベル定数 =====

export const INQUIRY_TYPE_LABELS: Record<InquiryType, string> = {
  purchase: '購入相談',
  sale: '売却相談',
  rental: '賃貸相談',
  consultation: '一般相談',
  complaint: 'クレーム',
  other: 'その他',
};

export const INQUIRY_STATUS_LABELS: Record<InquiryStatus, string> = {
  new: '新規',
  in_progress: '対応中',
  resolved: '解決済み',
  escalated: 'エスカレーション',
};

export const INQUIRY_PRIORITY_LABELS: Record<InquiryPriority, string> = {
  low: '低',
  medium: '中',
  high: '高',
  urgent: '緊急',
};

export const CENTER_STATUS_LABELS: Record<CenterStatus, string> = {
  active: '稼働中',
  inactive: '停止中',
  maintenance: 'メンテナンス中',
};

export const PROJECT_TYPE_LABELS: Record<ProjectType, string> = {
  residential: '住宅',
  commercial: '商業施設',
  land: '土地',
  investment: '投資物件',
};

export const PROJECT_STATUS_LABELS: Record<ProjectStatus, string> = {
  planning: '計画中',
  active: '進行中',
  completed: '完了',
  on_hold: '保留',
};

export const AGENT_ROLE_LABELS: Record<AgentRole, string> = {
  agent: 'エージェント',
  supervisor: 'スーパーバイザー',
  manager: 'マネージャー',
};

export const AGENT_AVAILABILITY_LABELS: Record<AgentAvailability, string> = {
  available: '対応可能',
  busy: '対応中',
  offline: 'オフライン',
};

// ===== カラー定数 =====

export const INQUIRY_STATUS_COLORS: Record<InquiryStatus, string> = {
  new: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  in_progress: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  resolved: 'bg-green-500/20 text-green-400 border-green-500/30',
  escalated: 'bg-red-500/20 text-red-400 border-red-500/30',
};

export const INQUIRY_PRIORITY_COLORS: Record<InquiryPriority, string> = {
  low: 'bg-slate-500/20 text-slate-400 border-slate-500/30',
  medium: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  high: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
  urgent: 'bg-red-500/20 text-red-400 border-red-500/30',
};

export const INQUIRY_TYPE_COLORS: Record<InquiryType, string> = {
  purchase: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
  sale: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
  rental: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30',
  consultation: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  complaint: 'bg-red-500/20 text-red-400 border-red-500/30',
  other: 'bg-slate-500/20 text-slate-400 border-slate-500/30',
};

export const CENTER_STATUS_COLORS: Record<CenterStatus, string> = {
  active: 'bg-green-500/20 text-green-400 border-green-500/30',
  inactive: 'bg-slate-500/20 text-slate-400 border-slate-500/30',
  maintenance: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
};

export const PROJECT_STATUS_COLORS: Record<ProjectStatus, string> = {
  planning: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  active: 'bg-green-500/20 text-green-400 border-green-500/30',
  completed: 'bg-slate-500/20 text-slate-400 border-slate-500/30',
  on_hold: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
};

export const AGENT_AVAILABILITY_COLORS: Record<AgentAvailability, string> = {
  available: 'bg-green-500/20 text-green-400 border-green-500/30',
  busy: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  offline: 'bg-slate-500/20 text-slate-400 border-slate-500/30',
};
