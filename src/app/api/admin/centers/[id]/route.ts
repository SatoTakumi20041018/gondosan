import { NextRequest, NextResponse } from 'next/server';
import { centers, agents, inquiries } from '@/lib/callcenter-data';
import { CallCenter } from '@/lib/callcenter-types';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const center = centers.find((c) => c.id === id);

  if (!center) {
    return NextResponse.json({ error: 'Center not found' }, { status: 404 });
  }

  const centerAgents = agents.filter((a) => a.centerId === id);
  const centerInquiries = inquiries.filter((i) => i.centerId === id);

  return NextResponse.json({
    ...center,
    agents: centerAgents,
    inquiries: centerInquiries,
  });
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const center = centers.find((c) => c.id === id);

  if (!center) {
    return NextResponse.json({ error: 'Center not found' }, { status: 404 });
  }

  const body = await request.json() as Partial<CallCenter>;
  const updated: CallCenter = { ...center, ...body, id: center.id };

  return NextResponse.json(updated);
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const center = centers.find((c) => c.id === id);

  if (!center) {
    return NextResponse.json({ error: 'Center not found' }, { status: 404 });
  }

  const deactivated: CallCenter = { ...center, status: 'inactive' };

  return NextResponse.json({
    message: 'Center deactivated',
    center: deactivated,
  });
}
