// src/app/api/lms/attempts/route.ts
import { NextResponse } from "next/server";
import { lmsService } from "@/services/lms";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { quizId, candidateId } = body;
    if (!quizId || !candidateId) {
      return NextResponse.json({ error: "quizId and candidateId required" }, { status: 400 });
    }
    const result = await lmsService.startQuizAttempt(Number(quizId), Number(candidateId));
    return NextResponse.json(result); // { attemptId, quiz }
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const candidateId = url.searchParams.get("candidateId");
    if (!candidateId) {
      return NextResponse.json([], { status: 200 }); // Return empty array if no candidateId
    }
    const items = await lmsService.getAttemptsByCandidate(Number(candidateId));
    return NextResponse.json(items);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
