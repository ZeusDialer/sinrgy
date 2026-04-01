// src/app/api/lms/quizzes/questions/route.ts
import { NextResponse } from "next/server";
import { lmsService } from "@/services/lms";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const created = await lmsService.createQuestion(body);
    return NextResponse.json(created, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
