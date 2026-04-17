import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    enabledGates: 5,
    enabledTriggers: 4,
    enabledHooks: 3,
    highRiskPaths: 2,
    currentBlockers: 1
  });
}
