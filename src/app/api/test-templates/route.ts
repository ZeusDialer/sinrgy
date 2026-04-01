import { NextResponse } from 'next/server';

const mockTemplates = [
    { id: 1, name: 'Test de Personalidad (Big Five)' },
    { id: 2, name: 'Tests Cognitivos' },
    { id: 3, name: 'Test de Tolerancia a la Frustración (FDS)' },
    { id: 4, name: 'Test de Inteligencia Emocional' },
    { id: 5, name: 'Test DISC – Perfil de Venta' },
];

export async function GET() {
  try {
    return NextResponse.json(mockTemplates);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
