
import { NextResponse } from 'next/server';

// Datos de ejemplo de tests completados por un candidato
const mockResults = {
    tests: [
        { 
            id: 1, 
            candidate_id: 2,
            template_id: 'test-bigfive', // Usamos el slug como ID de plantilla
            template_name: 'Test de Personalidad (Big Five)', 
            status: 'Completado',
            score: 82.50, 
            total_seconds: 755, 
            qcount: 25, 
            points_sum: 103,
            raw_result: { pointsSum: 103, maxPossible: 125 }
        },
        { 
            id: 2, 
            candidate_id: 2,
            template_id: 'test-cognitive', // Usamos el slug como ID de plantilla
            template_name: 'Tests Cognitivos', 
            status: 'Completado',
            score: 50.00, 
            total_seconds: 320, 
            qcount: 2, 
            points_sum: 5,
            raw_result: { pointsSum: 5, maxPossible: 10 }
        },
    ]
};

export async function GET(req: Request, { params }: { params: { id: string } }) {
  // const candidateId = params.id;
  // Simulating a successful response with mock data
  try {
    return NextResponse.json(mockResults);
  } catch (err: any) {
    console.error(err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
