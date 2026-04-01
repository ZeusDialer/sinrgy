// src/app/api/lms/summary/[candidateId]/route.ts
import { NextResponse } from "next/server";
import { lmsService } from "@/services/lms";

export async function GET(req: Request, { params }: { params: { candidateId: string } }) {
  try {
    const candidateId = Number(params.candidateId);
    const summary = await lmsService.getCandidateSummary(candidateId);
    return NextResponse.json(summary);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
