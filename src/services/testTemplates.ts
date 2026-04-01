
export type TestQuestion = {
    id: string;
    type: "text" | "textarea" | "radio" | "email" | "tel" | "likert";
    label: string;
    options?: string[]; // Para radio
    scale?: number; // Para likert (e.g., 5)
    dimension?: string;
    subscale?: string;
    inverted?: boolean; // Para puntuaciones invertidas
    correctAnswer?: string; // Para tests cognitivos
    required: boolean;
}

export type TestTemplate = {
    id: string;
    name: string;
    description: string;
    questions: TestQuestion[];
    weight: number; // Ponderación del test para el progreso global
};

export type AssignedTest = {
    id: string; // Corresponds to the TestTemplate id
    name: string;
    status: 'Pendiente' | 'Completado';
    score?: number; // Puntuación obtenida (0-100)
    resultDetails?: any; // Para guardar resultados por dimensión
}

const mockTestTemplates: TestTemplate[] = [
    {
        id: 'test-bigfive', name: 'Test de Personalidad (Big Five)', weight: 0.20,
        description: 'Evalúa tu personalidad en base a cinco grandes dimensiones. Por favor, indica tu grado de acuerdo con cada afirmación (1=Muy en desacuerdo, 5=Muy de acuerdo).',
        questions: [
            { id: 'bf-ap-1', type: 'likert', scale: 5, dimension: 'Apertura', label: 'Me gusta probar cosas nuevas aunque no sepa cómo resultarán.', required: true },
            { id: 'bf-ap-2', type: 'likert', scale: 5, dimension: 'Apertura', label: 'Disfruto aprendiendo sobre temas que no conocía antes.', required: true },
            { id: 'bf-ap-3', type: 'likert', scale: 5, dimension: 'Apertura', label: 'Me considero creativo en mi forma de trabajar.', required: true },
            { id: 'bf-ap-4', type: 'likert', scale: 5, dimension: 'Apertura', label: 'Me interesa la cultura y las artes.', required: true },
            { id: 'bf-ap-5', type: 'likert', scale: 5, dimension: 'Apertura', label: 'Prefiero la rutina a la improvisación.', inverted: true, required: true },
            
            { id: 'bf-re-1', type: 'likert', scale: 5, dimension: 'Responsabilidad', label: 'Cumplo mis compromisos sin que me lo recuerden.', required: true },
            { id: 'bf-re-2', type: 'likert', scale: 5, dimension: 'Responsabilidad', label: 'Organizo mi trabajo para cumplir plazos.', required: true },
            { id: 'bf-re-3', type: 'likert', scale: 5, dimension: 'Responsabilidad', label: 'Me esfuerzo por hacer todo perfectamente.', required: true },
            { id: 'bf-re-4', type: 'likert', scale: 5, dimension: 'Responsabilidad', label: 'Soy puntual con mis tareas y citas.', required: true },
            { id: 'bf-re-5', type: 'likert', scale: 5, dimension: 'Responsabilidad', label: 'Me cuesta planificar mi trabajo diario.', inverted: true, required: true },
            
            { id: 'bf-ex-1', type: 'likert', scale: 5, dimension: 'Extraversión', label: 'Me siento cómodo hablando con desconocidos.', required: true },
            { id: 'bf-ex-2', type: 'likert', scale: 5, dimension: 'Extraversión', label: 'Disfruto liderando grupos.', required: true },
            { id: 'bf-ex-3', type: 'likert', scale: 5, dimension: 'Extraversión', label: 'Busco interacción social incluso si estoy cansado.', required: true },
            { id: 'bf-ex-4', type: 'likert', scale: 5, dimension: 'Extraversión', label: 'Prefiero trabajar solo que en equipo.', inverted: true, required: true },
            { id: 'bf-ex-5', type: 'likert', scale: 5, dimension: 'Extraversión', label: 'Me siento enérgico en reuniones o llamadas.', required: true },
            
            { id: 'bf-am-1', type: 'likert', scale: 5, dimension: 'Amabilidad', label: 'Trato de evitar conflictos con compañeros y clientes.', required: true },
            { id: 'bf-am-2', type: 'likert', scale: 5, dimension: 'Amabilidad', label: 'Me pongo en el lugar de los demás.', required: true },
            { id: 'bf-am-3', type: 'likert', scale: 5, dimension: 'Amabilidad', label: 'Soy cooperativo y ayudo cuando puedo.', required: true },
            { id: 'bf-am-4', type: 'likert', scale: 5, dimension: 'Amabilidad', label: 'Suelo ser crítico y confrontativo.', inverted: true, required: true },
            { id: 'bf-am-5', type: 'likert', scale: 5, dimension: 'Amabilidad', label: 'Confío en que la gente generalmente tiene buenas intenciones.', required: true },
            
            { id: 'bf-ne-1', type: 'likert', scale: 5, dimension: 'Neuroticismo', label: 'Me siento nervioso ante clientes difíciles.', required: true },
            { id: 'bf-ne-2', type: 'likert', scale: 5, dimension: 'Neuroticismo', label: 'Me irrito fácilmente cuando las cosas no salen como quiero.', required: true },
            { id: 'bf-ne-3', type: 'likert', scale: 5, dimension: 'Neuroticismo', label: 'Me preocupo por errores pasados.', required: true },
            { id: 'bf-ne-4', type: 'likert', scale: 5, dimension: 'Neuroticismo', label: 'Mantengo la calma bajo presión.', inverted: true, required: true },
            { id: 'bf-ne-5', type: 'likert', scale: 5, dimension: 'Neuroticismo', label: 'Me siento emocionalmente estable la mayor parte del tiempo.', inverted: true, required: true },
        ]
    },
    {
        id: 'test-fds', name: 'Test de Tolerancia a la Frustración (FDS)', weight: 0.15,
        description: 'Este test mide cómo reaccionas ante los obstáculos, las esperas y la incertidumbre. Por favor, indica tu grado de acuerdo con cada afirmación.',
        questions: [
            { id: 'fds-ob-1', type: 'likert', scale: 5, subscale: 'Obstáculos', label: 'Me enfado fácilmente cuando no logro una venta.', required: true },
            { id: 'fds-ob-2', type: 'likert', scale: 5, subscale: 'Obstáculos', label: 'Me resulta difícil continuar cuando un cliente se muestra difícil.', required: true },
            { id: 'fds-ob-3', type: 'likert', scale: 5, subscale: 'Obstáculos', label: 'Puedo mantener la calma incluso si se acumulan problemas.', inverted: true, required: true },
            { id: 'fds-ti-1', type: 'likert', scale: 5, subscale: 'Tiempo', label: 'Me irrita esperar a que otros contesten o reaccionen.', required: true },
            { id: 'fds-ti-2', type: 'likert', scale: 5, subscale: 'Tiempo', label: 'Puedo ser paciente aunque el cliente sea lento.', inverted: true, required: true },
            { id: 'fds-in-1', type: 'likert', scale: 5, subscale: 'Incertidumbre', label: 'Me preocupa cuando no sé qué va a pasar en el día laboral.', required: true },
            { id: 'fds-in-2', type: 'likert', scale: 5, subscale: 'Incertidumbre', label: 'Prefiero tener instrucciones claras antes de empezar.', required: true },
        ]
    },
    {
        id: 'test-ie', name: 'Test de Inteligencia Emocional', weight: 0.20,
        description: 'Evalúa diferentes aspectos de tu inteligencia emocional en el entorno laboral. Indica tu grado de acuerdo.',
        questions: [
            { id: 'ie-ac-1', type: 'likert', scale: 5, dimension: 'Autoconciencia', label: 'Reconozco rápidamente mis emociones mientras trabajo.', required: true },
            { id: 'ie-ac-2', type: 'likert', scale: 5, dimension: 'Autoconciencia', label: 'Sé cómo mis emociones afectan mi desempeño.', required: true },
            { id: 'ie-ag-1', type: 'likert', scale: 5, dimension: 'Autogestión', label: 'Puedo calmarme tras una llamada difícil.', required: true },
            { id: 'ie-ag-2', type: 'likert', scale: 5, dimension: 'Autogestión', label: 'No dejo que la frustración afecte mis decisiones.', required: true },
            { id: 'ie-cs-1', type: 'likert', scale: 5, dimension: 'Conciencia Social', label: 'Detecto cuándo un cliente está incómodo o enojado.', required: true },
            { id: 'ie-cs-2', type: 'likert', scale: 5, dimension: 'Conciencia Social', label: 'Comprendo los sentimientos de mis compañeros durante el trabajo en equipo.', required: true },
            { id: 'ie-gr-1', type: 'likert', scale: 5, dimension: 'Gestión de Relaciones', label: 'Sé reconducir la conversación cuando un cliente se enfada.', required: true },
            { id: 'ie-gr-2', type: 'likert', scale: 5, dimension: 'Gestión de Relaciones', label: 'Mantengo relaciones positivas con clientes y compañeros.', required: true },
        ]
    },
    {
        id: 'test-disc', name: 'Test DISC – Perfil de Venta', weight: 0.15,
        description: 'Indica en una escala de 1 a 5 cómo te identificas con las siguientes afirmaciones.',
        questions: [
            { id: 'disc-d-1', type: 'likert', scale: 5, dimension: 'Dominante', label: 'Me gusta tomar decisiones rápidas.', required: true },
            { id: 'disc-d-2', type: 'likert', scale: 5, dimension: 'Dominante', label: 'Prefiero liderar antes que seguir.', required: true },
            { id: 'disc-i-1', type: 'likert', scale: 5, dimension: 'Influyente', label: 'Me gusta persuadir y convencer.', required: true },
            { id: 'disc-i-2', type: 'likert', scale: 5, dimension: 'Influyente', label: 'Disfruto estableciendo relaciones con clientes nuevos.', required: true },
            { id: 'disc-s-1', type: 'likert', scale: 5, dimension: 'Estable', label: 'Prefiero mantener la calma y la consistencia en el trabajo.', required: true },
            { id: 'disc-s-2', type: 'likert', scale: 5, dimension: 'Estable', label: 'Trabajo mejor siguiendo rutinas claras.', required: true },
            { id: 'disc-c-1', type: 'likert', scale: 5, dimension: 'Concienzudo', label: 'Reviso los detalles antes de enviar información.', required: true },
            { id: 'disc-c-2', type: 'likert', scale: 5, dimension: 'Concienzudo', label: 'Me aseguro de cumplir todos los procedimientos.', required: true },
        ]
    },
    {
        id: 'test-cognitive', name: 'Tests Cognitivos', weight: 0.30,
        description: 'Responde a las siguientes preguntas para evaluar tus habilidades cognitivas.',
        questions: [
            { id: 'cog-num-1', type: 'text', dimension: 'Razonamiento Numérico', label: 'Si un agente vende 12 productos por día a $15 cada uno, ¿cuánto genera en 5 días?', correctAnswer: '900', required: true },
            { id: 'cog-num-2', type: 'text', dimension: 'Razonamiento Numérico', label: 'Completa la serie: 2, 4, 8, 16, ?', correctAnswer: '32', required: true },
        ]
    }
];

export async function getTestTemplates(): Promise<TestTemplate[]> {
  return new Promise(resolve => setTimeout(() => resolve(mockTestTemplates), 100));
}

export async function getTestTemplate(templateId: string): Promise<TestTemplate | null> {
    const template = mockTestTemplates.find(t => t.id === templateId) || null;
    return new Promise(resolve => setTimeout(() => resolve(template), 100));
}
