
'use server';
/**
 * @fileOverview Flujo para el asistente de IA de soporte técnico.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { search } from 'duck-duck-scrape';
import { googleAI } from '@genkit-ai/googleai';

// --- Esquemas de Entrada y Salida ---

const SupportAssistantInputSchema = z.object({
  query: z.string().describe("La pregunta actual del agente de soporte."),
  ticketSubject: z.string().describe("El asunto del ticket que se está tratando."),
  ticketHistory: z.string().describe("El historial de la conversación del ticket hasta ahora."),
});
export type SupportAssistantInput = z.infer<typeof SupportAssistantInputSchema>;

const SupportAssistantOutputSchema = z.string().describe("La respuesta de la IA para el agente de soporte.");


// --- Herramienta de Búsqueda en Internet ---

const internetSearchTool = ai.defineTool(
  {
    name: 'internetSearchTool',
    description: 'Busca en internet para encontrar información sobre problemas técnicos, especialmente relacionados con Vicidial, APIs, o errores de software. Úsalo si la documentación interna no proporciona una respuesta.',
    input: { schema: z.string().describe("La consulta de búsqueda.") },
    output: { schema: z.string().describe("Un resumen de los resultados de la búsqueda.") },
  },
  async (query) => {
    console.log(`Ejecutando búsqueda en internet para: "${query}"`);
    try {
        const searchResults = await search(query, {
            safeSearch: 'moderate',
            region: 'wt-wt'
        });
        
        if (!searchResults.results || searchResults.results.length === 0) {
            return "No se encontraron resultados relevantes en internet.";
        }

        // Resumir los primeros resultados
        const summary = searchResults.results.slice(0, 3).map(res => 
            `- ${res.title}: ${res.description}`
        ).join('\n');
        
        return `Resumen de la búsqueda:\n${summary}`;

    } catch (error) {
        console.error("Error en la búsqueda de DuckDuckGo:", error);
        return "Hubo un error al intentar buscar en internet.";
    }
  }
);


// --- Prompt y Flow Principal ---

export async function runSupportAssistant(input: SupportAssistantInput): Promise<string> {
  return supportAssistantFlow(input);
}

const prompt = ai.definePrompt({
  name: 'supportAssistantPrompt',
  input: { schema: SupportAssistantInputSchema },
  output: { schema: SupportAssistantOutputSchema },
  model: googleAI.model('gemini-1.5-flash'),
  tools: [internetSearchTool],
  prompt: `Eres un asistente experto de soporte técnico para una plataforma SaaS llamada Synergy Sales Hub, que se integra con Vicidial. Tu misión es ayudar al agente de soporte a resolver tickets de clientes de forma rápida y precisa.

**Contexto del Ticket:**
- **Asunto:** {{{ticketSubject}}}
- **Historial:**
{{{ticketHistory}}}

**Instrucciones:**
1.  **Analiza la pregunta del agente** en el contexto del ticket.
2.  **Primero, intenta responder basándote en tu conocimiento interno de la plataforma Synergy y Vicidial.** Eres un experto en ambas.
3.  **Si no encuentras una solución clara** o si el problema parece estar relacionado con una API externa, un error de software desconocido o una configuración muy específica de Vicidial, **UTILIZA LA HERRAMIENTA \`internetSearchTool\`** para buscar una solución en la web.
4.  Proporciona respuestas claras, concisas y accionables.

**Pregunta del Agente:**
"{{{query}}}"`,
});

const supportAssistantFlow = ai.defineFlow(
  {
    name: 'supportAssistantFlow',
    inputSchema: SupportAssistantInputSchema,
    outputSchema: SupportAssistantOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
