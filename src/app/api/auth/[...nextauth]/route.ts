import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json(
    { message: 'Auth is not configured yet. Please set up NextAuth when ready.' },
    { status: 501 }
  );
}

export async function POST() {
  return NextResponse.json(
    { message: 'Auth is not configured yet. Please set up NextAuth when ready.' },
    { status: 501 }
  );
}
