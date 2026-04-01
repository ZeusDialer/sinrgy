// src/app/api/lms/quizzes/route.ts
import { NextResponse } from "next/server";
import { lmsService } from "@/services/lms";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const created = await lmsService.createQuiz(body);
    return NextResponse.json(created, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const moduloId = url.searchParams.get("moduloId");
    if (!moduloId) {
      return NextResponse.json({ error: "moduloId is required" }, { status: 400 });
    }
    const items = await lmsService.getQuizzesByModulo(Number(moduloId));
    return NextResponse.json(items);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
