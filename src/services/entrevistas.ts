
'use client';

// Este servicio simulará la interacción con la IA para analizar transcripciones.

export interface InterviewData {
    candidateId: number;
    candidateName: string;
    type: 'phone_interview' | 'in_person';
}

export interface InterviewResult {
    affirmations: number;
    negations: number;
    keywords: string[];
    summary: string;
}

const AFFIRMATIVE_REGEX = /\b(si|claro|por supuesto|sí|vale|de acuerdo|correcto|perfecto|entiendo|interesa)\b/gi;
const NEGATIVE_REGEX = /\b(no|nunca|imposible|no puedo|no me interesa|ninguno|pero|problema)\b/gi;
const KEYWORDS = ['precio', 'oferta', 'contratar', 'disponibilidad', 'horario', 'condiciones', 'comisiones', 'experiencia'];

/**
 * Simula el análisis de una transcripción por parte de una IA.
 * En una aplicación real, esto sería una llamada a un endpoint de Genkit o similar.
 */
export async function analyzeTranscript(transcript: string): Promise<InterviewResult> {
    
    // Simular el retraso de la IA
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const transcriptLower = transcript.toLowerCase();

    const affirmations = (transcriptLower.match(AFFIRMATIVE_REGEX) || []).length;
    const negations = (transcriptLower.match(NEGATIVE_REGEX) || []).length;
    
    const keywordsFound = KEYWORDS.filter(k => transcriptLower.includes(k));
    
    const summary = `El candidato muestra una actitud generalmente positiva (${affirmations} afirmaciones) pero presenta algunas dudas (${negations} negaciones), sobre todo en temas como: ${keywordsFound.join(', ')}.`;

    return {
        affirmations,
        negations,
        keywords: keywordsFound,
        summary
    };
}
