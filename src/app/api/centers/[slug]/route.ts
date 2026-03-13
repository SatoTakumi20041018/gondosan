import { NextRequest, NextResponse } from 'next/server';
import { centers, agents } from '@/lib/callcenter-data';
import { CallCenter } from '@/lib/callcenter-types';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const center = centers.find((c) => c.slug === slug);

  if (!center) {
    return NextResponse.json({ error: 'Center not found' }, { status: 404 });
  }

  const centerAgents = agents.filter((a) => a.centerId === center.id);

  return NextResponse.json({ ...center, agents: centerAgents });
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const center = centers.find((c) => c.slug === slug);

  if (!center) {
    return NextResponse.json({ error: 'Center not found' }, { status: 404 });
  }

  const body = await request.json() as Partial<CallCenter>;
  const updated: CallCenter = { ...center, ...body, id: center.id };

  return NextResponse.json(updated);
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const center = centers.find((c) => c.slug === slug);

  if (!center) {
    return NextResponse.json({ error: 'Center not found' }, { status: 404 });
  }

  return NextResponse.json({ message: 'Center deleted', id: center.id });
}
