// src/app/api/lms/cursos/[id]/route.ts
import { NextResponse } from "next/server";
import { lmsService } from "@/services/lms";

export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const curso = await lmsService.getCursoById(Number(params.id));
    if (!curso) {
      return NextResponse.json({ error: "Curso no encontrado" }, { status: 404 });
    }
    return NextResponse.json(curso);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
