// src/app/api/lms/modulos/route.ts
import { NextResponse } from "next/server";
import { lmsService } from "@/services/lms";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const created = await lmsService.createModulo(body);
    return NextResponse.json(created, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const cursoId = url.searchParams.get("cursoId");
    if (!cursoId) {
      return NextResponse.json({ error: "cursoId is required" }, { status: 400 });
    }
    const items = await lmsService.getModulosByCurso(Number(cursoId));
    return NextResponse.json(items);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
