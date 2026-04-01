// src/app/api/lms/enroll/route.ts
import { NextResponse } from "next/server";
import { lmsService } from "@/services/lms";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { courseId, candidateId } = body;
    if (!courseId || !candidateId) {
      return NextResponse.json({ error: "courseId and candidateId required" }, { status: 400 });
    }
    const enrollment = await lmsService.enrollUser(Number(courseId), Number(candidateId));
    return NextResponse.json(enrollment);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
