import { NextResponse } from 'next/server';
import { agents, centers } from '@/lib/callcenter-data';

export async function GET() {
  const centerMap = new Map(centers.map((c) => [c.id, c.name]));

  const ranked = [...agents]
    .sort((a, b) => b.satisfactionRate - a.satisfactionRate)
    .map((agent, index) => ({
      rank: index + 1,
      ...agent,
      centerName: centerMap.get(agent.centerId) ?? '不明',
    }));

  return NextResponse.json(ranked);
}
