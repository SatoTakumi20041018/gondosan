import { NextRequest, NextResponse } from 'next/server';
import { projects } from '@/lib/callcenter-data';
import { RealEstateProject, ProjectType, ProjectStatus } from '@/lib/callcenter-types';

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const type = searchParams.get('type') as ProjectType | null;
  const status = searchParams.get('status') as ProjectStatus | null;

  let filtered = [...projects];

  if (type) {
    filtered = filtered.filter((p) => p.type === type);
  }
  if (status) {
    filtered = filtered.filter((p) => p.status === status);
  }

  return NextResponse.json(filtered);
}

export async function POST(request: NextRequest) {
  const body = await request.json() as Partial<RealEstateProject>;

  if (!body.name || !body.type) {
    return NextResponse.json(
      { error: 'name and type are required' },
      { status: 400 }
    );
  }

  const newProject: RealEstateProject = {
    id: `proj-${Date.now()}`,
    name: body.name,
    type: body.type,
    status: body.status ?? 'planning',
    location: body.location ?? '',
    budget: body.budget ?? '',
    description: body.description ?? '',
    inquiryCount: body.inquiryCount ?? 0,
    startDate: body.startDate ?? new Date().toISOString().split('T')[0],
    expectedCompletion: body.expectedCompletion ?? '',
  };

  return NextResponse.json(newProject, { status: 201 });
}
