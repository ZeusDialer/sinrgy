// src/app/api/lms/cursos/route.ts
import { NextResponse } from "next/server";
import { lmsService } from "@/services/lms";

export async function GET() {
  try {
    const cursos = await lmsService.getCursos();
    return NextResponse.json(cursos);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const newCurso = await lmsService.createCurso(body);
    return NextResponse.json(newCurso, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
