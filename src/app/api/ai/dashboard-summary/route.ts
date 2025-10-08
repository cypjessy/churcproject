
import { NextResponse } from 'next/server';
import { generateDashboardSummary, DashboardSummaryInput } from '@/ai/flows/dashboard-summary-flow';

export async function POST(request: Request) {
  try {
    const body: DashboardSummaryInput = await request.json();
    
    // Your AI processing logic is temporarily replaced with a mock response for debugging.
    const mockSummary = {
      recommendations: [
        "This is a mock recommendation to test the API route.",
        "If you see this, the client-server connection is working."
      ]
    };

    // To re-enable the actual AI flow, uncomment the lines below and remove the mock.
    // const result = await generateDashboardSummary(body);
    // return NextResponse.json(result);

    return NextResponse.json(mockSummary);

  } catch (error: any) {
    console.error('Error in dashboard-summary API route:', error);
    return NextResponse.json(
      { error: error.message || 'An unexpected error occurred.' },
      { status: 500 }
    );
  }
}
