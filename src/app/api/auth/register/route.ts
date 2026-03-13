import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  const body = await request.json() as { name?: string; email?: string; password?: string };

  if (!body.name || !body.email || !body.password) {
    return NextResponse.json(
      { error: 'name, email, and password are required' },
      { status: 400 }
    );
  }

  return NextResponse.json(
    {
      message: 'User registered successfully',
      user: {
        id: `user-${Date.now()}`,
        name: body.name,
        email: body.email,
      },
    },
    { status: 201 }
  );
}
