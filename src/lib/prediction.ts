import { Equipment, InspectionRecord, FailureRecord, ReplacementPrediction } from './types';
import { differenceInDays, addDays, format } from 'date-fns';

const TODAY = '2026-03-13';

export function calculatePrediction(
  eq: Equipment,
  inspections: InspectionRecord[],
  failures: FailureRecord[]
): ReplacementPrediction {
  const reasons: string[] = [];
  let urgencyScore = 0;
  let dataPoints = 0;

  const installDate = new Date(eq.installDate);
  const today = new Date(TODAY);
  const endOfLifeDate = addDays(installDate, eq.lifespanYears * 365);
  const ageYears = differenceInDays(today, installDate) / 365;
  const remainingDays = differenceInDays(endOfLifeDate, today);
  const lifespanRatio = ageYears / eq.lifespanYears;

  dataPoints++;
  if (remainingDays <= 0) {
    urgencyScore += 30;
    reasons.push(`耐用年数超過（${Math.abs(Math.round(remainingDays / 365 * 10) / 10)}年超過）`);
  } else if (lifespanRatio > 0.9) {
    urgencyScore += 25;
    reasons.push(`耐用年数残り${Math.round(remainingDays / 30)}ヶ月`);
  } else if (lifespanRatio > 0.75) {
    urgencyScore += 15;
    reasons.push(`耐用年数の${Math.round(lifespanRatio * 100)}%経過`);
  } else if (lifespanRatio > 0.5) {
    urgencyScore += 5;
  }

  const eqInspections = inspections
    .filter(i => i.equipmentId === eq.id)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  if (eqInspections.length >= 2) {
    dataPoints += eqInspections.length;
    const conditions = eqInspections.map((ins, idx) => ({ x: idx, y: ins.condition }));
    const trend = linearTrend(conditions);

    if (trend.slope < -0.5) {
      urgencyScore += 35;
      reasons.push(`コンディション急速低下中（傾き: ${trend.slope.toFixed(2)}/点検）`);
    } else if (trend.slope < -0.2) {
      urgencyScore += 20;
      reasons.push(`コンディション低下傾向（傾き: ${trend.slope.toFixed(2)}/点検）`);
    } else if (trend.slope < 0) {
      urgencyScore += 10;
      reasons.push('コンディション緩やかに低下');
    }

    const lastCondition = eqInspections[eqInspections.length - 1].condition;
    if (lastCondition <= 3) {
      urgencyScore += 15;
      reasons.push(`直近コンディション: ${lastCondition}/10（危険水準）`);
    } else if (lastCondition <= 5) {
      urgencyScore += 8;
      reasons.push(`直近コンディション: ${lastCondition}/10（注意水準）`);
    }

    const recentResults = eqInspections.slice(-3).map(i => i.result);
    const consecutiveIssues = recentResults.filter(r => r !== 'pass').length;
    if (consecutiveIssues >= 3) {
      urgencyScore += 10;
      reasons.push('直近3回連続でWarning/Fail');
    } else if (consecutiveIssues >= 2) {
      urgencyScore += 5;
      reasons.push('直近点検でWarning/Fail複数回');
    }
  } else if (eqInspections.length === 1) {
    dataPoints++;
  }

  const eqFailures = failures.filter(f => f.equipmentId === eq.id);
  if (eqFailures.length > 0) {
    dataPoints += eqFailures.length;
    const criticalFailures = eqFailures.filter(f => f.severity === 'critical').length;
    const majorFailures = eqFailures.filter(f => f.severity === 'major').length;

    if (criticalFailures > 0) {
      urgencyScore += 25;
      reasons.push(`重大故障歴 ${criticalFailures}件`);
    } else if (majorFailures > 0) {
      urgencyScore += 15;
      reasons.push(`故障歴 ${majorFailures}件（major）`);
    } else {
      urgencyScore += 5;
      reasons.push(`軽微な故障歴 ${eqFailures.length}件`);
    }

    const recentFailures = eqFailures.filter(
      f => differenceInDays(today, new Date(f.date)) < 730
    );
    if (recentFailures.length >= 2) {
      urgencyScore += 10;
      reasons.push('直近2年で複数回故障');
    }
  }

  if (eq.status === 'replace_soon') urgencyScore += 10;
  else if (eq.status === 'warning') urgencyScore += 5;

  urgencyScore = Math.min(urgencyScore, 100);

  let urgency: ReplacementPrediction['urgency'];
  let predictedDaysFromNow: number;

  if (urgencyScore >= 70) {
    urgency = 'critical';
    predictedDaysFromNow = Math.max(0, Math.min(90, remainingDays));
  } else if (urgencyScore >= 50) {
    urgency = 'high';
    predictedDaysFromNow = Math.max(30, Math.min(180, remainingDays));
  } else if (urgencyScore >= 30) {
    urgency = 'medium';
    predictedDaysFromNow = Math.max(90, Math.min(365, remainingDays));
  } else {
    urgency = 'low';
    predictedDaysFromNow = Math.max(180, remainingDays);
  }

  if (eqInspections.length >= 3) {
    const conditions = eqInspections.map((ins, idx) => ({ x: idx, y: ins.condition }));
    const trend = linearTrend(conditions);
    if (trend.slope < 0) {
      const lastCondition = eqInspections[eqInspections.length - 1].condition;
      const avgInspectionInterval = eq.inspectionIntervalDays;
      const daysUntilDanger = (lastCondition - 3) / Math.abs(trend.slope) * avgInspectionInterval;
      if (daysUntilDanger > 0 && daysUntilDanger < predictedDaysFromNow) {
        predictedDaysFromNow = Math.round(daysUntilDanger);
        reasons.push(`トレンド分析: 約${Math.round(daysUntilDanger / 30)}ヶ月後に危険水準到達予測`);
      }
    }
  }

  const predictedDate = format(addDays(today, predictedDaysFromNow), 'yyyy-MM-dd');
  const confidence = Math.min(0.95, 0.3 + (dataPoints * 0.05));
  const estimatedCost = estimateReplacementCost(eq);

  if (reasons.length === 0) reasons.push('現時点で特筆すべきリスクなし');

  return {
    equipmentId: eq.id,
    predictedDate,
    confidence: Math.round(confidence * 100) / 100,
    urgency,
    reasons,
    estimatedCost,
    dataPointsUsed: dataPoints,
  };
}

function linearTrend(points: { x: number; y: number }[]): { slope: number; intercept: number } {
  const n = points.length;
  if (n < 2) return { slope: 0, intercept: points[0]?.y ?? 0 };
  const sumX = points.reduce((s, p) => s + p.x, 0);
  const sumY = points.reduce((s, p) => s + p.y, 0);
  const sumXY = points.reduce((s, p) => s + p.x * p.y, 0);
  const sumXX = points.reduce((s, p) => s + p.x * p.x, 0);
  const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
  const intercept = (sumY - slope * sumX) / n;
  return { slope: isNaN(slope) ? 0 : slope, intercept: isNaN(intercept) ? 0 : intercept };
}

function estimateReplacementCost(eq: Equipment): number {
  const baseCosts: Record<string, number> = {
    hvac: 500000, plumbing: 300000, electrical: 800000, fire_safety: 400000,
    kitchen: 600000, elevator: 5000000, room: 200000, other: 300000,
  };
  return baseCosts[eq.category] || 300000;
}

export function getAllPredictions(
  equipmentList: Equipment[],
  inspections: InspectionRecord[],
  failures: FailureRecord[]
): ReplacementPrediction[] {
  return equipmentList
    .map(eq => calculatePrediction(eq, inspections, failures))
    .sort((a, b) => {
      const urgencyOrder = { critical: 0, high: 1, medium: 2, low: 3 };
      return urgencyOrder[a.urgency] - urgencyOrder[b.urgency];
    });
}
