
import { NextResponse } from 'next/server';
import { getTestTemplate } from '@/services/testTemplates'; // CORREGIDO: Importar desde el nuevo servicio

// Esta función simula la generación de respuestas para un test específico.
const generateMockAnswersForTest = (template: any) => {
  if (!template || !template.questions) {
    return [];
  }

  return template.questions.map((q: any, index: number) => {
    let answer_text = null;
    let numeric_value = null;

    if (q.type === 'likert') {
      numeric_value = Math.floor(Math.random() * 5) + 1; // Random Likert score 1-5
    } else {
      answer_text = `Respuesta de ejemplo ${index + 1}`;
    }

    return {
      id: index + 1,
      question_id: q.id,
      qtext: q.label, // Usar el texto real de la pregunta
      answer_text,
      numeric_value,
      points_awarded: numeric_value || Math.floor(Math.random() * 5), // Simular puntos
    };
  });
};


export async function GET(req: Request, { params }: { params: { id: string } }) {
  const id = params.id;
  try {
    // 1. Obtener la plantilla del test para saber las preguntas reales.
    // Aunque el id del candidate_test no es el mismo que el template_id,
    // en esta simulación lo usaremos para encontrar el test correcto.
    
    // Para simplificar, asumimos que el ID pasado es el slug de la plantilla.
    // Esto es una simplificación para la simulación.
    const testTemplate = await getTestTemplate(id);

    // 2. Generar respuestas mock basadas en las preguntas del test.
    const mockAnswers = generateMockAnswersForTest(testTemplate);
    
    return NextResponse.json(mockAnswers);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
