import { NextResponse } from 'next/server';

const mockSummary = {
    summary: {
        avg_score: 78.75,
        avg_seconds: 537.5
    }
};

export async function GET(req: Request, { params }: { params: { id: string } }) {
  // const candidateId = params.id;
  // Simulating a successful response with mock data
  try {
    return NextResponse.json(mockSummary);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
