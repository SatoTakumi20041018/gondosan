import { NextResponse } from 'next/server';
import { centers, agents, inquiries, projects } from '@/lib/callcenter-data';

export async function GET() {
  const totalCenters = centers.length;
  const activeCenters = centers.filter((c) => c.status === 'active').length;
  const totalAgents = agents.length;
  const availableAgents = agents.filter((a) => a.status === 'available').length;

  const inquiriesByStatus = {
    new: inquiries.filter((i) => i.status === 'new').length,
    in_progress: inquiries.filter((i) => i.status === 'in_progress').length,
    resolved: inquiries.filter((i) => i.status === 'resolved').length,
    escalated: inquiries.filter((i) => i.status === 'escalated').length,
  };

  const inquiriesByType = {
    purchase: inquiries.filter((i) => i.type === 'purchase').length,
    sale: inquiries.filter((i) => i.type === 'sale').length,
    rental: inquiries.filter((i) => i.type === 'rental').length,
    consultation: inquiries.filter((i) => i.type === 'consultation').length,
    complaint: inquiries.filter((i) => i.type === 'complaint').length,
    other: inquiries.filter((i) => i.type === 'other').length,
  };

  const inquiriesByPriority = {
    low: inquiries.filter((i) => i.priority === 'low').length,
    medium: inquiries.filter((i) => i.priority === 'medium').length,
    high: inquiries.filter((i) => i.priority === 'high').length,
    urgent: inquiries.filter((i) => i.priority === 'urgent').length,
  };

  const avgSatisfaction =
    centers.reduce((sum, c) => sum + c.satisfactionRate, 0) / totalCenters;

  const avgResponseTime =
    centers.reduce((sum, c) => sum + c.responseTimeAvg, 0) / totalCenters;

  const totalMonthlyInquiries = centers.reduce(
    (sum, c) => sum + c.monthlyInquiries,
    0
  );

  const projectsByStatus = {
    planning: projects.filter((p) => p.status === 'planning').length,
    active: projects.filter((p) => p.status === 'active').length,
    completed: projects.filter((p) => p.status === 'completed').length,
    on_hold: projects.filter((p) => p.status === 'on_hold').length,
  };

  return NextResponse.json({
    centers: {
      total: totalCenters,
      active: activeCenters,
    },
    agents: {
      total: totalAgents,
      available: availableAgents,
    },
    inquiries: {
      total: inquiries.length,
      byStatus: inquiriesByStatus,
      byType: inquiriesByType,
      byPriority: inquiriesByPriority,
    },
    projects: {
      total: projects.length,
      byStatus: projectsByStatus,
    },
    performance: {
      avgSatisfactionRate: Math.round(avgSatisfaction * 10) / 10,
      avgResponseTimeMinutes: Math.round(avgResponseTime * 10) / 10,
      totalMonthlyInquiries,
    },
  });
}
