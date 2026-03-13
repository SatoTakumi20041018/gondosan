import { NextResponse } from 'next/server';
import { centers, agents, inquiries } from '@/lib/callcenter-data';

export async function GET() {
  const adminCenters = centers.map((center) => {
    const centerAgents = agents.filter((a) => a.centerId === center.id);
    const centerInquiries = inquiries.filter((i) => i.centerId === center.id);

    const inquiryStats = {
      total: centerInquiries.length,
      new: centerInquiries.filter((i) => i.status === 'new').length,
      inProgress: centerInquiries.filter((i) => i.status === 'in_progress').length,
      resolved: centerInquiries.filter((i) => i.status === 'resolved').length,
      escalated: centerInquiries.filter((i) => i.status === 'escalated').length,
    };

    const agentStats = {
      total: centerAgents.length,
      available: centerAgents.filter((a) => a.status === 'available').length,
      busy: centerAgents.filter((a) => a.status === 'busy').length,
      offline: centerAgents.filter((a) => a.status === 'offline').length,
    };

    return {
      ...center,
      agentStats,
      inquiryStats,
    };
  });

  return NextResponse.json(adminCenters);
}
