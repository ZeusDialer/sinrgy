// src/app/api/lms/attempts/[id]/submit/route.ts
import { NextResponse } from "next/server";
import { lmsService } from "@/services/lms";

export async function POST(req: Request, { params }: { params: { id: string } }) {
  try {
    const attemptId = Number(params.id);
    const body = await req.json();
    const { answers } = body;
    if (!Array.isArray(answers)) {
      return NextResponse.json({ error: "answers array required" }, { status: 400 });
    }
    const result = await lmsService.submitQuizAttempt(attemptId, answers);
    return NextResponse.json(result);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
