import { NextRequest, NextResponse } from 'next/server';
import { inquiries } from '@/lib/callcenter-data';
import { Inquiry, InquiryStatus, InquiryType, InquiryPriority } from '@/lib/callcenter-types';

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const status = searchParams.get('status') as InquiryStatus | null;
  const type = searchParams.get('type') as InquiryType | null;
  const centerId = searchParams.get('centerId');
  const priority = searchParams.get('priority') as InquiryPriority | null;

  let filtered = [...inquiries];

  if (status) {
    filtered = filtered.filter((i) => i.status === status);
  }
  if (type) {
    filtered = filtered.filter((i) => i.type === type);
  }
  if (centerId) {
    filtered = filtered.filter((i) => i.centerId === centerId);
  }
  if (priority) {
    filtered = filtered.filter((i) => i.priority === priority);
  }

  return NextResponse.json(filtered);
}

export async function POST(request: NextRequest) {
  const body = await request.json() as Partial<Inquiry>;

  if (!body.customerName || !body.subject || !body.centerId) {
    return NextResponse.json(
      { error: 'customerName, subject, and centerId are required' },
      { status: 400 }
    );
  }

  const now = new Date().toISOString();
  const newInquiry: Inquiry = {
    id: `inq-${Date.now()}`,
    customerName: body.customerName,
    phone: body.phone ?? '',
    email: body.email ?? '',
    type: body.type ?? 'other',
    status: body.status ?? 'new',
    priority: body.priority ?? 'medium',
    subject: body.subject,
    description: body.description ?? '',
    assignedTo: body.assignedTo ?? null,
    centerId: body.centerId,
    createdAt: now,
    updatedAt: now,
    projectId: body.projectId ?? null,
  };

  return NextResponse.json(newInquiry, { status: 201 });
}
