export type EquipmentStatus = 'running' | 'stopped' | 'maintenance' | 'warning' | 'replace_soon';

export type EquipmentCategory =
  | 'hvac'
  | 'plumbing'
  | 'electrical'
  | 'fire_safety'
  | 'kitchen'
  | 'elevator'
  | 'room'
  | 'other';

export interface Equipment {
  id: string;
  name: string;
  category: EquipmentCategory;
  model: string;
  manufacturer: string;
  serialNumber: string;
  installDate: string;
  lifespanYears: number;
  warrantyUntil: string;
  location: {
    floor: number;
    room: string;
    x: number;
    y: number;
  };
  status: EquipmentStatus;
  lastInspectionDate: string | null;
  nextInspectionDate: string | null;
  inspectionIntervalDays: number;
  notes: string;
}

export interface InspectionRecord {
  id: string;
  equipmentId: string;
  date: string;
  inspector: string;
  type: 'routine' | 'emergency' | 'replacement' | 'repair';
  result: 'pass' | 'warning' | 'fail';
  findings: string;
  actionTaken: string;
  condition: number;
  photos: string[];
  nextRecommendedDate: string | null;
}

export interface FailureRecord {
  id: string;
  equipmentId: string;
  date: string;
  description: string;
  severity: 'minor' | 'major' | 'critical';
  downtime: number;
  repairCost: number;
  rootCause: string;
}

export interface ReplacementPrediction {
  equipmentId: string;
  predictedDate: string;
  confidence: number;
  urgency: 'low' | 'medium' | 'high' | 'critical';
  reasons: string[];
  estimatedCost: number;
  dataPointsUsed: number;
}

export interface Floor {
  number: number;
  name: string;
  rooms: Room[];
}

export interface Room {
  id: string;
  name: string;
  type: 'guest' | 'common' | 'mechanical' | 'kitchen' | 'office' | 'lobby' | 'corridor';
  x: number;
  y: number;
  width: number;
  height: number;
}

export const CATEGORY_LABELS: Record<EquipmentCategory, string> = {
  hvac: '空調',
  plumbing: '給排水',
  electrical: '電気',
  fire_safety: '消防',
  kitchen: '厨房',
  elevator: 'エレベーター',
  room: '客室設備',
  other: 'その他',
};

export const STATUS_LABELS: Record<EquipmentStatus, string> = {
  running: '稼働中',
  stopped: '停止中',
  maintenance: '点検中',
  warning: '注意',
  replace_soon: '要交換',
};

export const STATUS_COLORS: Record<EquipmentStatus, string> = {
  running: '#22c55e',
  stopped: '#64748b',
  maintenance: '#3b82f6',
  warning: '#f59e0b',
  replace_soon: '#ef4444',
};
