import { NextResponse } from 'next/server';

// This is a mock version of the submit endpoint.
// It doesn't use a database and simulates a successful submission.

export async function POST(req: Request) {
  const { candidateId, templateId, startedAt, finishedAt, answers } = await req.json();

  if (!candidateId || !templateId || !finishedAt) {
    return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
  }

  try {
    // Simulate scoring logic
    const pointsSum = Math.floor(Math.random() * 80) + 20; // Random score between 20 and 100
    const maxPossible = 100;
    const scorePercent = (pointsSum / maxPossible) * 100;
    
    console.log(`Simulating test submission for candidate ${candidateId} on test ${templateId}`);

    // Return a successful response
    return NextResponse.json({ success: true, candidateTestId: Date.now(), scorePercent, pointsSum, maxPossible });
  } catch (err: any) {
    console.error(err);
    return NextResponse.json({ error: 'Server error simulation', details: err.message }, { status: 500 });
  }
}
