
"use client";
import { getTestTemplate as getTemplate, getTestTemplates as getAllTemplates } from './testTemplates';
import type { TestTemplate, TestQuestion, AssignedTest } from './testTemplates';

// --- TIPOS Y DATOS MOCK ---

export type CandidateStatus = 'Postulante' | 'Entrevistado' | 'En Pruebas' | 'Contratado' | 'Descartado';

export type Candidate = {
    id: number;
    nombre: string;
    telefono: string;
    email: string;
    rol: CandidateStatus;
    progress: number;
    preselected: boolean;
};


export type Commercial = {
    id: string;
    name: string;
}

let mockCandidates: Candidate[] = [
    { id: 1, nombre: 'Ana Gómez', telefono: '600111222', email: 'ana.gomez@email.com', rol: 'Postulante', progress: 10, preselected: false },
    { id: 2, nombre: 'Luis Fernández', telefono: '600333444', email: 'luis.fernandez@email.com', rol: 'En Pruebas', progress: 65, preselected: true },
    { id: 3, nombre: 'Marta Jiménez', telefono: '600555666', email: 'marta.jimenez@email.com', rol: 'Contratado', progress: 100, preselected: true },
    { id: 4, nombre: 'Jorge Sáez', telefono: '600777888', email: 'jorge.saez@email.com', rol: 'Descartado', progress: 20, preselected: false },
];

let mockCommercials: Commercial[] = [
    { id: "user-1", name: "Juan Pérez" },
    { id: "user-2", name: "Ana López" },
    { id: "user-3", name: "Carlos García" },
    { id: "user-4", name: "Lucía Martínez" },
    { id: "user-5", name: "Miguel Torres" },
    { id: "user-6", name: "Sofía Rojas (Externo)" },
];

const mockAssignedTests: { [candidateId: string]: AssignedTest[] } = {
    "2": [
        { id: 'test-bigfive', name: 'Test de Personalidad (Big Five)', status: 'Completado', score: 85, resultDetails: [{dimension: "Apertura", score: 4.2}, {dimension: "Responsabilidad", score: 4.8}, {dimension: "Extraversión", score: 4.5}, {dimension: "Amabilidad", score: 3.9}, {dimension: "Neuroticismo", score: 2.1}] },
        { id: 'test-disc', name: 'Test DISC – Perfil de Venta', status: 'Pendiente' },
    ]
};


// --- FUNCIONES DEL SERVICIO (simulan llamadas a Firebase) ---

export async function getCandidates(): Promise<Candidate[]> {
  console.log("Servicio: Obteniendo candidatos...");
  return new Promise(resolve => setTimeout(() => resolve([...mockCandidates]), 300));
}

export async function getTestTemplates(): Promise<TestTemplate[]> {
  console.log("Servicio: Obteniendo plantillas de tests...");
  return getAllTemplates();
}

export async function getTestTemplate(templateId: string): Promise<TestTemplate | null> {
    console.log(`Servicio: Obteniendo plantilla completa del test ${templateId}...`);
    return getTemplate(templateId);
}

export async function getCandidateTests(candidateId: string): Promise<AssignedTest[]> {
    console.log(`Servicio: Obteniendo tests para el candidato ${candidateId}...`);
    const tests = mockAssignedTests[candidateId] || [];
    return new Promise(resolve => setTimeout(() => resolve(tests), 250));
}

function calculateLikertScore(questions: TestQuestion[], answers: Record<string, any>) {
    const scoresByDimension: Record<string, { total: number; count: number }> = {};
    let totalScore = 0;
    let questionCount = 0;

    questions.forEach(q => {
        const answer = parseInt(answers[q.id], 10);
        if (!isNaN(answer)) {
            const score = q.inverted ? 6 - answer : answer;
            const dimension = q.dimension || q.subscale || 'General';
            
            if (!scoresByDimension[dimension]) {
                scoresByDimension[dimension] = { total: 0, count: 0 };
            }
            scoresByDimension[dimension].total += score;
            scoresByDimension[dimension].count += 1;
            totalScore += score;
            questionCount++;
        }
    });

    const averageScores = Object.entries(scoresByDimension).map(([dimension, data]) => ({
        dimension,
        score: parseFloat((data.total / data.count).toFixed(2)),
    }));

    const overallAverage = questionCount > 0 ? (totalScore / questionCount) : 0;
    const overallPercentage = (overallAverage / 5) * 100;

    return { score: overallPercentage, resultDetails: averageScores };
}

function calculateCognitiveScore(questions: TestQuestion[], answers: Record<string, any>) {
    let correctAnswers = 0;
    questions.forEach(q => {
        if (q.correctAnswer && answers[q.id]?.trim() === q.correctAnswer) {
            correctAnswers++;
        }
    });
    return { score: (correctAnswers / questions.length) * 100, resultDetails: { correct: correctAnswers, total: questions.length } };
}

async function recalculateOverallProgress(candidateId: string) {
    const assignedTests = mockAssignedTests[candidateId] || [];
    const completedTests = assignedTests.filter(t => t.status === 'Completado' && t.score !== undefined);
    const mockTestTemplates = await getAllTemplates();

    let totalWeightedScore = 0;
    let totalWeight = 0;
    
    completedTests.forEach(test => {
        const template = mockTestTemplates.find(t => t.id === test.id);
        if (template) {
            totalWeightedScore += (test.score! / 100) * template.weight;
            totalWeight += template.weight;
        }
    });
    
    const newProgress = totalWeight > 0 ? (totalWeightedScore / totalWeight) * 100 : 0;

    mockCandidates = mockCandidates.map(c => 
        c.id === parseInt(candidateId, 10) ? { ...c, progress: Math.min(100, newProgress) } : c
    );
    console.log(`Progreso global para candidato ${candidateId} actualizado a: ${newProgress.toFixed(2)}%`);
}

export async function submitTestAnswer(candidateId: string, testId: string, answers: any): Promise<void> {
    console.log(`Servicio: Guardando respuesta para test ${testId} del candidato ${candidateId}...`);
    
    const template = await getTemplate(testId);
    if (!template) {
        throw new Error("Plantilla de test no encontrada");
    }

    let result: { score: number, resultDetails: any };
    if (template.questions.some(q => q.type === 'likert')) {
        result = calculateLikertScore(template.questions, answers);
    } else {
        result = calculateCognitiveScore(template.questions, answers);
    }
    
    if (mockAssignedTests[candidateId]) {
        const testIndex = mockAssignedTests[candidateId].findIndex(t => t.id === testId);
        if (testIndex > -1) {
            mockAssignedTests[candidateId][testIndex].status = 'Completado';
            mockAssignedTests[candidateId][testIndex].score = result.score;
            mockAssignedTests[candidateId][testIndex].resultDetails = result.resultDetails;
        }
    }
    
    await recalculateOverallProgress(candidateId);
    
    return new Promise(resolve => setTimeout(resolve, 400));
}

export async function assignTestsToCandidate(candidateId: string, templateIds: string[]): Promise<void> {
    console.log(`Servicio: Asignando ${templateIds.length} tests al candidato ${candidateId}...`);
    const mockTestTemplates = await getAllTemplates();
    const assignedTests: AssignedTest[] = templateIds.map(id => {
        const template = mockTestTemplates.find(t => t.id === id);
        return {
            id: template?.id || id,
            name: template?.name || 'Test Desconocido',
            status: 'Pendiente',
        };
    });

    mockAssignedTests[candidateId] = assignedTests;
    console.log("Estado de tests asignados actualizado:", mockAssignedTests);
    
    return new Promise(resolve => setTimeout(() => resolve(), 500));
}

export async function createCandidate(data: Omit<Candidate, 'id' | 'rol' | 'progress' | 'preselected'>): Promise<Candidate> {
    const newCandidate: Candidate = { id: Date.now(), ...data, rol: 'Postulante', progress: 10, preselected: false };
    mockCandidates.unshift(newCandidate);
    console.log("Servicio: Creando nuevo candidato...", newCandidate);
    return new Promise(resolve => setTimeout(() => resolve(newCandidate), 200));
}

export async function hireCandidate(candidateId: number, newRole: 'Comercial Interno' | 'Comercial Externo'): Promise<void> {
    console.log(`Servicio: Contratando al candidato ${candidateId} como ${newRole}`);
    let candidateToHire: Candidate | undefined;
    mockCandidates = mockCandidates.map(c => {
        if (c.id === candidateId) {
            candidateToHire = { ...c, rol: 'Contratado' };
            return candidateToHire;
        }
        return c;
    });

    if (candidateToHire) {
        // Add to the list of commercials if not already there
        const existingCommercial = mockCommercials.find(comm => comm.name === candidateToHire!.nombre);
        if (!existingCommercial) {
            mockCommercials.push({ id: `user-${candidateToHire.id}`, name: candidateToHire.nombre });
            console.log(`Servicio: ${candidateToHire.nombre} añadido a la lista de comerciales.`);
        }
    } else {
        throw new Error("Candidato no encontrado");
    }

    return new Promise(resolve => setTimeout(resolve, 300));
}

export async function getCommercials(): Promise<Commercial[]> {
    console.log("Servicio: Obteniendo lista de comerciales...");
    return new Promise(resolve => setTimeout(() => resolve([...mockCommercials]), 100));
}
export { type TestTemplate, type TestQuestion, type AssignedTest };
