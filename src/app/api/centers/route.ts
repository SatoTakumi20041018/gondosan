import { NextRequest, NextResponse } from 'next/server';
import { centers } from '@/lib/callcenter-data';
import { CallCenter } from '@/lib/callcenter-types';

export async function GET() {
  return NextResponse.json(centers);
}

export async function POST(request: NextRequest) {
  const body = await request.json() as Partial<CallCenter>;

  if (!body.name || !body.slug) {
    return NextResponse.json(
      { error: 'name and slug are required' },
      { status: 400 }
    );
  }

  const newCenter: CallCenter = {
    id: `center-${Date.now()}`,
    slug: body.slug,
    name: body.name,
    location: body.location ?? '',
    address: body.address ?? '',
    phone: body.phone ?? '',
    email: body.email ?? '',
    operatingHours: body.operatingHours ?? '9:00-18:00',
    agentCount: body.agentCount ?? 0,
    status: body.status ?? 'active',
    specialties: body.specialties ?? [],
    description: body.description ?? '',
    monthlyInquiries: body.monthlyInquiries ?? 0,
    satisfactionRate: body.satisfactionRate ?? 0,
    responseTimeAvg: body.responseTimeAvg ?? 0,
  };

  return NextResponse.json(newCenter, { status: 201 });
}
