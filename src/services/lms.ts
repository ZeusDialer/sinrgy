// src/services/lms.ts
// Servicio que actúa como "capa de datos".
// Hoy mock en memoria; mañana reemplazas las funciones por queries MySQL.
// Exporta funciones asíncronas con la misma firma que esperarán las rutas API.

export type Curso = {
  id: number;
  slug: string;
  titulo: string;
  descripcion?: string;
  creado_por?: number;
  created_at?: string;
};

export type Modulo = {
  id: number;
  curso_id: number;
  titulo: string;
  content_type?: "TEXT" | "VIDEO" | "IMAGE";
  content_url?: string | null;
  position?: number;
};

export type Quiz = {
  id: number;
  modulo_id: number;
  title: string;
  passing_score?: number;
  max_attempts?: number;
};

export type QuizQuestion = {
  id: number;
  quiz_id: number;
  qtext: string;
  qtype: "MULTIPLE_CHOICE" | "NUMERIC" | "OPEN";
  options?: any[] | null; // for MCQ: [{text, correct (bool), score?}]
  max_score?: number;
  position?: number;
};

export type Enrollment = {
  id: number;
  course_id: number;
  candidate_id: number | string;
  progress?: number;
  status?: "ENROLLED" | "IN_PROGRESS" | "COMPLETED";
  enrolled_at?: string;
};

export type QuizAttempt = {
  id: number;
  quiz_id: number;
  candidate_id: number | string;
  started_at: string;
  finished_at?: string | null;
  total_seconds?: number;
  score?: number;
  passed?: boolean;
};

export type QuizAnswer = {
  id: number;
  attempt_id: number;
  question_id: number;
  answer_text?: string | null;
  numeric_value?: number | null;
  selected_index?: number | null;
  points_awarded?: number;
  created_at?: string;
};

export type ReglaFormacion = {
  id?: string;
  name: string;
  kpi: string; // ej: 'tasa_cierre'
  condition: 'mayor_que' | 'menor_que';
  threshold: number;
  userGroup: 'todos' | 'internos' | 'externos';
  courseId: number;
  message: string;
};

/** -----------------------
 *  Mock DB (in-memory)
 *  ----------------------- */
let CURSO_ID = 8;
let MODULO_ID = 36;
let QUIZ_ID = 8;
let QUESTION_ID = 48;
let ENROLL_ID = 1;
let ATTEMPT_ID = 1;
let ANSWER_ID = 1;

let cursos: Curso[] = [
  {
    id: 1,
    slug: "onboarding-ventas",
    titulo: "Onboarding Ventas - Nivel 1",
    descripcion: "Curso inicial para vendedores: técnicas básicas, guion y reglas.",
    creado_por: 1,
    created_at: new Date().toISOString(),
  },
  {
    id: 2,
    slug: 'tecnicas-cierre-ventas',
    titulo: 'Técnicas de Cierre Efectivo de Ventas',
    descripcion: 'Aprende a convertir las conversaciones en ventas mediante técnicas psicológicas, métodos de cierre efectivos y seguimiento post-llamada.',
    creado_por: 1,
  },
  {
    id: 3,
    slug: 'fundamentos-telemarketing',
    titulo: 'Fundamentos del Telemarketing',
    descripcion: 'Comprende los fundamentos del telemarketing, la importancia del rol del agente en el proceso de ventas y adquiere las primeras técnicas de comunicación persuasiva.',
    creado_por: 1,
  },
  {
    id: 4,
    slug: 'fidelizacion-avanzada',
    titulo: 'Fidelización Avanzada de Clientes',
    descripcion: 'Domina las técnicas para retener clientes, aumentar su valor de vida (LTV) y reducir las bajas (clawback).',
    creado_por: 1,
  },
  {
    id: 5,
    slug: 'tecnicas-avanzadas-ventas',
    titulo: 'Técnicas Avanzadas de Ventas Telefónicas',
    descripcion: 'Dotar al agente de telemarketing de herramientas avanzadas para persuadir, cerrar ventas con mayor efectividad y superar objeciones complejas.',
    creado_por: 1
  },
  {
    id: 6,
    slug: 'tecnicas-avanzadas-ventas-vol2',
    titulo: 'Técnicas Avanzadas de Venta Telefónica (Vol. 2)',
    descripcion: 'Curso intermedio-avanzado para agentes con experiencia para reforzar el cierre y el manejo de objeciones complejas.',
    creado_por: 1
  },
  {
    id: 7,
    slug: 'manejo-estres-resiliencia',
    titulo: 'Manejo del Estrés y Resiliencia en Ventas Telefónicas',
    descripcion: 'Aprende a reconocer y manejar los factores de estrés, y a desarrollar resiliencia para mantener un rendimiento consistente.',
    creado_por: 1
  }
];

let modulos: Modulo[] = [
  // Curso 2: Técnicas de Cierre
  { id: 3, curso_id: 2, titulo: 'Psicología de la decisión de compra', content_type: 'TEXT', content_url: 'Explicación de cómo los clientes toman decisiones, factores emocionales vs racionales.', position: 1 },
  { id: 4, curso_id: 2, titulo: 'Métodos de cierre', content_type: 'TEXT', content_url: 'Diferencias entre cierre directo, alternativo, presuntivo; cuándo aplicar cada uno.', position: 2 },
  { id: 5, curso_id: 2, titulo: 'Manejo de objeciones', content_type: 'TEXT', content_url: 'Técnicas para responder a “no”, “lo pensaré”, “muy caro” y convertirlo en oportunidad.', position: 3 },
  { id: 6, curso_id: 2, titulo: 'Seguimiento post-llamada', content_type: 'TEXT', content_url: 'Cómo crear seguimiento efectivo para cerrar ventas perdidas.', position: 4 },
  
  // Curso 3: Fundamentos Telemarketing
  { id: 7, curso_id: 3, titulo: 'Introducción al Telemarketing', content_type: 'TEXT', content_url: 'Definición, tipos (inbound/outbound) y papel en la estrategia comercial.', position: 1 },
  { id: 8, curso_id: 3, titulo: 'El rol del agente de telemarketing', content_type: 'TEXT', content_url: 'Competencias clave: comunicación, escucha activa, resiliencia y ética.', position: 2 },
  { id: 9, curso_id: 3, titulo: 'El guion de ventas', content_type: 'TEXT', content_url: 'Estructura: saludo, interés, beneficios, objeciones y cierre.', position: 3 },
  { id: 10, curso_id: 3, titulo: 'Técnicas de comunicación persuasiva', content_type: 'TEXT', content_url: 'Técnica del "sí continuo", preguntas abiertas y lenguaje positivo.', position: 4 },
  { id: 11, curso_id: 3, titulo: 'Manejo de objeciones y cierre de ventas', content_type: 'TEXT', content_url: 'Estrategias para superarlas: Feel-Felt-Found, reenfocar en beneficios.', position: 5 },

  // Curso 4: Fidelización
  { id: 12, curso_id: 4, titulo: 'Entendiendo el Churn (Bajas)', content_type: 'TEXT', content_url: 'Por qué se van los clientes: análisis de las causas más comunes de baja temprana.', position: 1 },
  { id: 13, curso_id: 4, titulo: 'Comunicación Proactiva', content_type: 'VIDEO', content_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', position: 2 },
  { id: 14, curso_id: 4, titulo: 'Creación de Valor Añadido', content_type: 'TEXT', content_url: 'Estrategias para ofrecer servicios o beneficios adicionales que aumenten la percepción de valor del cliente.', position: 3 },
  { id: 15, curso_id: 4, titulo: 'Manejo de Reclamaciones', content_type: 'TEXT', content_url: 'Cómo convertir una queja en una oportunidad para reforzar la confianza y fidelizar al cliente.', position: 4 },
  { id: 16, curso_id: 4, titulo: 'Quiz de Fidelización', content_type: 'TEXT', content_url: 'Evaluación final sobre los conceptos aprendidos.', position: 5 },
  
  // Curso 5: Técnicas Avanzadas
  { id: 17, curso_id: 5, titulo: 'Psicología de la venta telefónica', content_type: 'TEXT', content_url: 'Principios de Cialdini aplicados al teléfono: reciprocidad, prueba social, etc.', position: 1 },
  { id: 18, curso_id: 5, titulo: 'Estrategias de apertura y generación de interés', content_type: 'TEXT', content_url: 'Cómo captar atención en los primeros 10 segundos.', position: 2 },
  { id: 19, curso_id: 5, titulo: 'Técnicas de escucha activa y sondeo', content_type: 'TEXT', content_url: 'Escucha activa nivel 2: interpretar emociones. Uso de preguntas de sondeo.', position: 3 },
  { id: 20, curso_id: 5, titulo: 'Manejo avanzado de objeciones', content_type: 'TEXT', content_url: 'Técnicas del “boomerang”, la balanza y el silencio.', position: 4 },
  { id: 21, curso_id: 5, titulo: 'Técnicas de cierre avanzadas', content_type: 'TEXT', content_url: 'Cierres alternativo, de prueba y por urgencia. Reconocer el momento exacto.', position: 5 },
  { id: 22, curso_id: 5, titulo: 'Gestión de llamadas difíciles', content_type: 'TEXT', content_url: 'Cómo manejar clientes agresivos, control emocional y técnicas de desescalada.', position: 6 },
  
  // Curso 6: Técnicas Avanzadas Vol. 2
  { id: 23, curso_id: 6, titulo: 'Introducción a la venta avanzada', position: 1 },
  { id: 24, curso_id: 6, titulo: 'Detección del perfil del cliente', position: 2 },
  { id: 25, curso_id: 6, titulo: 'Técnicas de persuasión aplicadas', position: 3 },
  { id: 26, curso_id: 6, titulo: 'Manejo de objeciones complejas', position: 4 },
  { id: 27, curso_id: 6, titulo: 'Cierre efectivo de la venta', position: 5 },
  { id: 28, curso_id: 6, titulo: 'Up-selling y Cross-selling', position: 6 },
  { id: 29, curso_id: 6, titulo: 'Evaluación y Quiz final', position: 7 },
  
  // Curso 7: Manejo del Estrés
  { id: 30, curso_id: 7, titulo: 'Introducción al estrés en ventas', content_type: 'TEXT', content_url: 'Qué es el estrés y cómo afecta la performance.', position: 1 },
  { id: 31, curso_id: 7, titulo: 'Autodiagnóstico del nivel de estrés', content_type: 'TEXT', content_url: 'Cuestionario para identificar síntomas físicos y emocionales.', position: 2 },
  { id: 32, curso_id: 7, titulo: 'Técnicas de manejo del estrés durante la llamada', content_type: 'TEXT', content_url: 'Respiración consciente y reestructuración cognitiva.', position: 3 },
  { id: 33, curso_id: 7, titulo: 'Estrategias de resiliencia', content_type: 'TEXT', content_url: 'Métodos prácticos para fortalecerla.', position: 4 },
  { id: 34, curso_id: 7, titulo: 'Prevención y autocuidado', content_type: 'TEXT', content_url: 'Importancia de pausas activas y relajación post-jornada.', position: 5 },
  { id: 35, curso_id: 7, titulo: 'Evaluación y quiz final', content_type: 'TEXT', content_url: 'Quiz sobre las técnicas aprendidas.', position: 6 },
];

let quizzes: Quiz[] = [
  { id: 2, modulo_id: 6, title: "Quiz Final: Técnicas de Cierre", passing_score: 80, max_attempts: 2 },
  { id: 3, modulo_id: 11, title: "Evaluación Final: Fundamentos del Telemarketing", passing_score: 70, max_attempts: 3 },
  { id: 4, modulo_id: 16, title: 'Quiz de Fidelización', passing_score: 75, max_attempts: 2 },
  { id: 5, modulo_id: 22, title: 'Evaluación Final: Técnicas Avanzadas', passing_score: 70, max_attempts: 3 },
  { id: 6, modulo_id: 29, title: "Quiz Final: Técnicas Avanzadas (Vol. 2)", passing_score: 70, max_attempts: 2 },
  { id: 7, modulo_id: 35, title: "Quiz Final: Manejo del Estrés y Resiliencia", passing_score: 70, max_attempts: 2 },
];

let questions: QuizQuestion[] = [
  // Quiz 2
  { id: 3, quiz_id: 2, qtext: "¿Cuál es la mejor técnica para un cliente indeciso?", qtype: 'MULTIPLE_CHOICE', options: [{ text: "Directo" }, { text: "Por elección" }, { text: "Presuntivo", correct: true }], max_score: 3, position: 1 },
  { id: 4, quiz_id: 2, qtext: "¿Qué factor emocional más afecta la decisión de compra?", qtype: 'MULTIPLE_CHOICE', options: [{ text: "El precio" }, { text: "La urgencia" }, { text: "Confianza en el vendedor", correct: true }], max_score: 2, position: 2 },
  
  // Quiz 3 (Fundamentos)
  { id: 5, quiz_id: 3, qtext: '¿Cuál es la diferencia entre telemarketing inbound y outbound?', qtype: 'MULTIPLE_CHOICE', options: [ { text: 'Inbound son llamadas que hacemos nosotros, outbound las que recibimos.', correct: false }, { text: 'Inbound son llamadas que recibimos, outbound son las que hacemos.', correct: true }, { text: 'No hay diferencia.', correct: false } ], max_score: 1, position: 1 },
  { id: 6, quiz_id: 3, qtext: '¿Qué porcentaje ideal de tiempo debería hablar el agente en una llamada de ventas?', qtype: 'MULTIPLE_CHOICE', options: [ { text: '70%', correct: false }, { text: '30%', correct: true }, { text: '50%', correct: false } ], max_score: 1, position: 2 },
  { id: 7, quiz_id: 3, qtext: 'El guion de ventas debe incluir:', qtype: 'MULTIPLE_CHOICE', options: [ { text: 'Saludo, chistes y cierre.', correct: false }, { text: 'Saludo, beneficios, manejo de objeciones y cierre.', correct: true }, { text: 'Solo el saludo y el cierre.', correct: false } ], max_score: 1, position: 3 },
  { id: 8, quiz_id: 3, qtext: 'Un cliente dice: “Es muy caro”. ¿Cuál es la mejor estrategia?', qtype: 'MULTIPLE_CHOICE', options: [ { text: 'Aceptar y terminar la llamada.', correct: false }, { text: 'Usar la técnica Feel-Felt-Found.', correct: true }, { text: 'Decirle que está equivocado.', correct: false } ], max_score: 1, position: 4 },
  { id: 9, quiz_id: 3, qtext: 'La escucha activa implica:', qtype: 'MULTIPLE_CHOICE', options: [ { text: 'Interrumpir al cliente para dar tu argumento.', correct: false }, { text: 'Dejar hablar al cliente y demostrar interés.', correct: true }, { text: 'Hablar más para convencer.', correct: false } ], max_score: 1, position: 5 },
  { id: 10, quiz_id: 3, qtext: '¿Qué tipo de lenguaje debe evitar un agente?', qtype: 'MULTIPLE_CHOICE', options: [ { text: 'Lenguaje técnico.', correct: false }, { text: 'Lenguaje negativo.', correct: true }, { text: 'Lenguaje persuasivo.', correct: false } ], max_score: 1, position: 6 },
  { id: 11, quiz_id: 3, qtext: '¿Cuál es una objeción común en telemarketing?', qtype: 'MULTIPLE_CHOICE', options: [ { text: 'El precio.', correct: true }, { text: 'El saludo.', correct: false }, { text: 'El tono de voz.', correct: false } ], max_score: 1, position: 7 },
  { id: 12, quiz_id: 3, qtext: 'El uso de un guion rígido sin adaptarlo al cliente es…', qtype: 'MULTIPLE_CHOICE', options: [ { text: 'Una buena práctica.', correct: false }, { text: 'Un error.', correct: true }, { text: 'Obligatorio.', correct: false } ], max_score: 1, position: 8 },
  { id: 13, quiz_id: 3, qtext: 'El objetivo del telemarketing es…', qtype: 'MULTIPLE_CHOICE', options: [ { text: 'Llamar sin propósito.', correct: false }, { text: 'Vender o generar leads.', correct: true }, { text: 'Hablar con el mayor número de personas.', correct: false } ], max_score: 1, position: 9 },
  { id: 14, quiz_id: 3, qtext: '¿Qué actitud debe mantener el agente ante un rechazo?', qtype: 'MULTIPLE_CHOICE', options: [ { text: 'Molestarse.', correct: false }, { text: 'Ser resiliente y continuar.', correct: true }, { text: 'Insistir sin parar.', correct: false } ], max_score: 1, position: 10 },

  // Quiz 4 (Fidelización)
  { id: 15, quiz_id: 4, qtext: 'La principal causa de baja de un cliente suele ser:', qtype: 'MULTIPLE_CHOICE', options: [{text: 'Precio'}, {text: 'Mala experiencia de servicio', correct: true}, {text: 'La competencia'}], max_score: 1 },
  { id: 16, quiz_id: 4, qtext: 'Una llamada de seguimiento de calidad debe centrarse en:', qtype: 'MULTIPLE_CHOICE', options: [{text: 'Vender otro producto'}, {text: 'Asegurar que el cliente está satisfecho', correct: true}, {text: 'Hablar del tiempo'}], max_score: 1 },
  { id: 17, quiz_id: 4, qtext: 'Convertir una queja en una oportunidad sirve para:', qtype: 'MULTIPLE_CHOICE', options: [{text: 'Ignorar el problema'}, {text: 'Reforzar la confianza del cliente', correct: true}, {text: 'Culpar a otro departamento'}], max_score: 1 },

  // Quiz 5 (Técnicas Avanzadas)
  { id: 18, quiz_id: 5, qtext: '¿Qué principio de Cialdini se aplica al decir: “Oferta válida solo hasta hoy”?', qtype: 'MULTIPLE_CHOICE', options: [{text: 'Autoridad'}, {text: 'Escasez', correct: true}, {text: 'Compromiso'}] },
  { id: 19, quiz_id: 5, qtext: 'El tono de voz debe ser…', qtype: 'MULTIPLE_CHOICE', options: [{text: 'Monótono.'}, {text: 'Variado y con pausas estratégicas.', correct: true}, {text: 'Alto para imponer.'}] },
  { id: 20, quiz_id: 5, qtext: '¿Cuál es la mejor apertura de llamada?', qtype: 'MULTIPLE_CHOICE', options: [{text: '“Le llamo para venderle un producto.”'}, {text: '“Buenos días, ¿sabía que puede reducir su factura?”', correct: true}, {text: '“¿Tiene tiempo?”'}] },
  { id: 21, quiz_id: 5, qtext: 'Una pregunta de sondeo adecuada es…', qtype: 'MULTIPLE_CHOICE', options: [{text: '“¿Quiere comprar ahora?”'}, {text: '“¿Qué aspecto valora más en su proveedor actual?”', correct: true}, {text: '“¿Está cansado de su servicio?”'}] },
  { id: 22, quiz_id: 5, qtext: 'Técnica del boomerang significa…', qtype: 'MULTIPLE_CHOICE', options: [{text: 'Ignorar la objeción.'}, {text: 'Usar la objeción como argumento.', correct: true}, {text: 'Cambiar de tema.'}] },
  { id: 23, quiz_id: 5, qtext: 'Ejemplo de cierre alternativo:', qtype: 'MULTIPLE_CHOICE', options: [{text: '“¿Le interesa o no?”'}, {text: '“¿Prefiere el plan básico o el premium?”', correct: true}, {text: '“Lo decide luego.”'}] },
  { id: 24, quiz_id: 5, qtext: 'Manejo de clientes difíciles requiere…', qtype: 'MULTIPLE_CHOICE', options: [{text: 'Contradecir al cliente.'}, {text: 'Empatizar y desescalar.', correct: true}, {text: 'Cerrar rápido.'}] },
  { id: 25, quiz_id: 5, qtext: 'Señal de que un cliente está listo para cerrar:', qtype: 'MULTIPLE_CHOICE', options: [{text: 'Se despide.'}, {text: 'Dice frases como “suena interesante”.', correct: true}, {text: 'Se enoja.'}] },
  { id: 26, quiz_id: 5, qtext: 'El porcentaje ideal de tiempo de escucha activa en una llamada es…', qtype: 'MULTIPLE_CHOICE', options: [{text: '30%'}, {text: '50%'}, {text: '70%', correct: true}] },
  { id: 27, quiz_id: 5, qtext: '¿Cuál es la mejor estrategia ante “Lo consultaré con mi pareja”?', qtype: 'MULTIPLE_CHOICE', options: [{text: 'Presionar para decidir ya.'}, {text: 'Reforzar beneficios y crear urgencia.', correct: true}, {text: 'Colgar.'}] },

  // Quiz 6 (Técnicas Avanzadas Vol. 2)
  { id: 28, quiz_id: 6, qtext: '¿Cuál es la principal diferencia entre un cierre directo y uno indirecto?', qtype: 'OPEN' },
  { id: 29, quiz_id: 6, qtext: 'Nombra dos señales implícitas de interés de un cliente.', qtype: 'OPEN' },
  { id: 30, quiz_id: 6, qtext: 'Si un cliente dice: “No tengo tiempo ahora”, ¿qué tipo de objeción es?', qtype: 'MULTIPLE_CHOICE', options: [{text: 'Precio'}, {text: 'Necesidad'}, {text: 'Tiempo', correct: true}] },
  { id: 31, quiz_id: 6, qtext: 'Reescribe esta respuesta para aplicar la técnica de reciprocidad.', qtype: 'OPEN' },
  { id: 32, quiz_id: 6, qtext: 'En qué momento es mejor introducir el cross-selling:', qtype: 'MULTIPLE_CHOICE', options: [{text: 'Al inicio'}, {text: 'Después de cerrar la venta principal', correct: true}, {text: 'Durante la presentación'}] },

  // Quiz 7 (Manejo del Estrés)
  { id: 33, quiz_id: 7, qtext: '¿Cuál es la diferencia entre estrés positivo y negativo?', qtype: 'OPEN' },
  { id: 34, quiz_id: 7, qtext: 'Nombra tres síntomas físicos de estrés laboral.', qtype: 'OPEN' },
  { id: 35, quiz_id: 7, qtext: 'Describe una técnica de resiliencia que puedas aplicar tras recibir un rechazo del cliente.', qtype: 'OPEN' },
  { id: 36, quiz_id: 7, qtext: 'En qué momento es más efectivo aplicar la respiración consciente durante la llamada.', qtype: 'OPEN' },
  { id: 37, quiz_id: 7, qtext: 'Menciona dos estrategias de autocuidado post-jornada.', qtype: 'OPEN' },
];

let enrollments: Enrollment[] = [];
let attempts: QuizAttempt[] = [];
let answers: QuizAnswer[] = [];

let reglasDeFormacion: ReglaFormacion[] = [
    { id: 'rule-1', name: 'Clawback Alto', kpi: 'indice_bajas', condition: 'mayor_que', threshold: 20, userGroup: 'todos', courseId: 4, message: 'Hemos detectado que tu índice de bajas es elevado. Te recomendamos realizar el curso de "Fidelización Avanzada" para reforzar este aspecto.' },
    { id: 'rule-2', name: 'Cierre Bajo', kpi: 'tasa_cierre', condition: 'menor_que', threshold: 15, userGroup: 'todos', courseId: 6, message: 'Tu índice de cierre es inferior al esperado. Para potenciar tus habilidades, te recomendamos el curso "Técnicas Avanzadas de Venta (Vol. 2)".' }
];

/** -----------------------
 *  Helper utils
 *  ----------------------- */
const now = () => new Date().toISOString();

export const lmsService = {
  // --- Formacion Automatizada ---
  getReglasDeFormacion: async (): Promise<ReglaFormacion[]> => {
    return reglasDeFormacion;
  },
  
  // --- Cursos ---
  getCursos: async (): Promise<Curso[]> => {
    return cursos.slice();
  },

  getCursoById: async (id: number): Promise<(Curso & { modules?: Modulo[]; quizzes?: Quiz[] }) | null> => {
    const c = cursos.find((x) => x.id === id);
    if (!c) return null;
    const modulesFor = modulos.filter((m) => m.curso_id === id).sort((a, b) => (a.position || 0) - (b.position || 0));
    const qs = quizzes.filter((q) => modulesFor.some((m) => m.id === q.modulo_id));
    return { ...c, modules: modulesFor, quizzes: qs };
  },

  createCurso: async (payload: Partial<Curso>): Promise<Curso> => {
    const newCurso: Curso = {
      id: CURSO_ID++,
      slug: (payload.slug as string) || `curso-${Date.now()}`,
      titulo: payload.titulo || "Sin título",
      descripcion: payload.descripcion || "",
      creado_por: payload.creado_por || 1,
      created_at: now(),
    };
    cursos.push(newCurso);
    return newCurso;
  },

  // --- Modules ---
  getModulosByCurso: async (cursoId: number): Promise<Modulo[]> => {
    return modulos.filter((m) => m.curso_id === Number(cursoId)).sort((a, b) => (a.position || 0) - (b.position || 0));
  },

  createModulo: async (payload: Partial<Modulo>): Promise<Modulo> => {
    const newModulo: Modulo = {
      id: MODULO_ID++,
      curso_id: Number(payload.curso_id),
      titulo: payload.titulo || "Módulo sin título",
      content_type: (payload.content_type as any) || "TEXT",
      content_url: payload.content_url || null,
      position: payload.position || 0,
    };
    modulos.push(newModulo);
    return newModulo;
  },

  updateModule: async (id: number, payload: Partial<Modulo>): Promise<Modulo | null> => {
      let updatedModule: Modulo | null = null;
      modulos = modulos.map(m => {
          if (m.id === id) {
              updatedModule = { ...m, ...payload };
              return updatedModule;
          }
          return m;
      });
      return updatedModule;
  },

  // --- Quizzes ---
  getQuizzesByModulo: async (moduloId: number): Promise<Quiz[]> => {
    return quizzes.filter((q) => q.modulo_id === Number(moduloId));
  },

  getQuizWithQuestions: async (quizId: number): Promise<(Quiz & { questions: QuizQuestion[] }) | null> => {
    const q = quizzes.find((x) => x.id === Number(quizId));
    if (!q) return null;
    const qs = questions.filter((qq) => qq.quiz_id === q.id).sort((a, b) => (a.position || 0) - (b.position || 0));
    return { ...q, questions: qs };
  },

  createQuiz: async (payload: Partial<Quiz>): Promise<Quiz> => {
    const newQuiz: Quiz = {
      id: QUIZ_ID++,
      modulo_id: Number(payload.modulo_id),
      title: payload.title || "Quiz sin título",
      passing_score: payload.passing_score ?? 70,
      max_attempts: payload.max_attempts ?? 5,
    };
    quizzes.push(newQuiz);
    return newQuiz;
  },

  createQuestion: async (payload: Partial<QuizQuestion>): Promise<QuizQuestion> => {
    const newQ: QuizQuestion = {
      id: QUESTION_ID++,
      quiz_id: Number(payload.quiz_id),
      qtext: payload.qtext || "",
      qtype: (payload.qtype as any) || "MULTIPLE_CHOICE",
      options: payload.options ?? null,
      max_score: payload.max_score ?? 1,
      position: payload.position ?? 0,
    };
    questions.push(newQ);
    return newQ;
  },

  // --- Enrollments ---
  enrollUser: async (courseId: number, candidateId: number | string): Promise<Enrollment> => {
    const exists = enrollments.find((e) => e.course_id === Number(courseId) && e.candidate_id === candidateId);
    if (exists) return exists;
    const newE: Enrollment = {
      id: ENROLL_ID++,
      course_id: Number(courseId),
      candidate_id: candidateId,
      enrolled_at: now(),
      progress: 0,
      status: "ENROLLED",
    };
    enrollments.push(newE);
    return newE;
  },

  getEnrollmentsByCandidate: async (candidateId: number): Promise<Enrollment[]> => {
    return enrollments.filter((e) => e.candidate_id === Number(candidateId));
  },

  // --- Quiz attempts ---
  startQuizAttempt: async (quizId: number, candidateId: number | string): Promise<{ attemptId: number; quiz: Quiz & { questions: QuizQuestion[] } }> => {
    const q = quizzes.find((qq) => qq.id === Number(quizId));
    if (!q) throw new Error("Quiz not found");
    const newAttempt: QuizAttempt = {
      id: ATTEMPT_ID++,
      quiz_id: q.id,
      candidate_id: candidateId,
      started_at: now(),
      finished_at: null,
      total_seconds: 0,
      score: 0,
      passed: false,
    };
    attempts.push(newAttempt);
    const quizFull = await lmsService.getQuizWithQuestions(q.id);
    return { attemptId: newAttempt.id, quiz: quizFull! };
  },

  submitQuizAttempt: async (
    attemptId: number,
    payloadAnswers: Array<{ question_id: number; selected_index?: number | null; numeric_value?: number | null; answer_text?: string | null }>
  ): Promise<{ scorePercent: number; passed: boolean; totalSeconds: number }> => {
    const attempt = attempts.find((a) => a.id === Number(attemptId));
    if (!attempt) throw new Error("Attempt not found");
    const quiz = quizzes.find((q) => q.id === attempt.quiz_id)!;
    const quizQuestions = questions.filter((q) => q.quiz_id === quiz.id);

    let pointsSum = 0;
    let maxPossible = 0;

    for (const a of payloadAnswers) {
      const q = quizQuestions.find((qq) => qq.id === Number(a.question_id));
      if (!q) continue;
      const max = Number(q.max_score ?? 1);
      maxPossible += max;
      let awarded = 0;
      if (q.qtype === "MULTIPLE_CHOICE") {
        const chosen = q.options ? q.options[a.selected_index as number] : null;
        if (chosen && (chosen.correct === true || chosen.correct === "true")) {
          awarded = max;
        } else {
          awarded = 0;
        }
      } else if (q.qtype === "NUMERIC") {
        const expected = q.options && q.options.expected ? Number(q.options.expected) : null;
        if (expected !== null && a.numeric_value != null) {
          const tol = (q.options && q.options.tolerance) ? Number(q.options.tolerance) : expected * 0.05;
          awarded = Math.abs(Number(a.numeric_value) - expected) <= tol ? max : 0;
        } else {
          awarded = Math.max(0, Math.min(max, Number(a.numeric_value) || 0));
        }
      } else {
        awarded = 0;
      }

      const ansRec: QuizAnswer = {
        id: ANSWER_ID++,
        attempt_id: attempt.id,
        question_id: q.id,
        answer_text: a.answer_text ?? null,
        numeric_value: a.numeric_value ?? null,
        selected_index: a.selected_index ?? null,
        points_awarded: awarded,
        created_at: now(),
      };
      answers.push(ansRec);
      pointsSum += awarded;
    }

    const finishedAt = new Date();
    const startedAt = new Date(attempt.started_at);
    const totalSeconds = Math.max(0, Math.floor((finishedAt.getTime() - startedAt.getTime()) / 1000));
    attempt.finished_at = finishedAt.toISOString();
    attempt.total_seconds = totalSeconds;
    const scorePercent = maxPossible === 0 ? 0 : (pointsSum / maxPossible) * 100;
    attempt.score = parseFloat(scorePercent.toFixed(2));
    attempt.passed = scorePercent >= (quiz.passing_score ?? 70);

    const module = modulos.find((m) => m.id === quizzes.find((q) => q.id === attempt.quiz_id)!.modulo_id);
    const courseId = module?.curso_id;
    if (courseId) {
      const enrollment = enrollments.find((e) => e.course_id === courseId && e.candidate_id === attempt.candidate_id);
      if (enrollment) {
        const quizIdsInCourse = quizzes.filter((qq) => modulos.filter((m) => m.curso_id === courseId).map((m) => m.id).includes(qq.modulo_id)).map((q) => q.id);
        const passedCount = attempts.filter((a) => a.candidate_id === attempt.candidate_id && quizIdsInCourse.includes(a.quiz_id) && a.passed).length;
        const totalQuizzes = quizIdsInCourse.length || 1;
        enrollment.progress = Math.round((passedCount / totalQuizzes) * 100);
        if (enrollment.progress >= 100) enrollment.status = "COMPLETED";
        else if (enrollment.progress > 0) enrollment.status = "IN_PROGRESS";
      }
    }

    return { scorePercent: parseFloat(scorePercent.toFixed(2)), passed: attempt.passed ?? false, totalSeconds };
  },

  // --- Attempts / Answers retrieval ---
  getAttemptsByCandidate: async (candidateId: number | string): Promise<QuizAttempt[]> => {
    return attempts.filter((a) => a.candidate_id === candidateId).sort((a, b) => (b.started_at > a.started_at ? 1 : -1));
  },

  getAnswersByAttempt: async (attemptId: number): Promise<QuizAnswer[]> => {
    return answers.filter((a) => a.attempt_id === Number(attemptId));
  },

  // --- Results summary for candidate (tests + quizzes + times) ---
  getCandidateSummary: async (candidateId: number) => {
    const atts = attempts.filter((a) => a.candidate_id === Number(candidateId));
    const avgScore = atts.length ? atts.reduce((s, x) => s + (x.score || 0), 0) / atts.length : 0;
    const avgSeconds = atts.length ? Math.round(atts.reduce((s, x) => s + (x.total_seconds || 0), 0) / atts.length) : 0;
    return { avgScore: parseFloat(avgScore.toFixed(2)), avgSeconds };
  },
};
