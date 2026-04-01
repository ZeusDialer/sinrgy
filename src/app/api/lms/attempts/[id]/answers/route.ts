// src/app/api/lms/attempts/[id]/answers/route.ts
import { NextResponse } from "next/server";
import { lmsService } from "@/services/lms";

export async function GET(req: Request, { params }: { params: { id: string } }) {
  try {
    const attemptId = Number(params.id);
    const items = await lmsService.getAnswersByAttempt(attemptId);
    return NextResponse.json(items);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
