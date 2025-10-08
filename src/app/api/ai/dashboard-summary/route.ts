
import { NextResponse } from 'next/server';
import { generateDashboardSummary, DashboardSummaryInput } from '@/ai/flows/dashboard-summary-flow';

export async function POST(request: Request) {
  try {
    const body: DashboardSummaryInput = await request.json();
    const result = await generateDashboardSummary(body);
    return NextResponse.json(result);
  } catch (error: any) {
    console.error('Error in dashboard-summary API route:', error);
    return NextResponse.json(
      { error: error.message || 'An unexpected error occurred.' },
      { status: 500 }
    );
  }
}
