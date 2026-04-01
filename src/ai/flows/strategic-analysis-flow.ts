
'use server';
/**
 * @fileOverview Flujo de IA para realizar un análisis estratégico del negocio.
 *
 * - runStrategicAnalysis - Una función que analiza los datos de negocio y devuelve insights.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { 
    StrategicAnalysisInputSchema, 
    StrategicAnalysisOutputSchema,
    type StrategicAnalysisInput,
    type StrategicAnalysisOutput
} from '@/ai/schemas/strategic-analysis-schemas';
import { googleAI } from '@genkit-ai/googleai';


export async function runStrategicAnalysis(input: StrategicAnalysisInput): Promise<StrategicAnalysisOutput> {
  return strategicAnalysisFlow(input);
}

const prompt = ai.definePrompt({
  name: 'strategicAnalysisPrompt',
  input: { schema: StrategicAnalysisInputSchema },
  output: { schema: StrategicAnalysisOutputSchema },
  model: googleAI.model('gemini-1.5-flash'),
  prompt: `Actúa como un Gran Estratega de Call Center. Tu misión es analizar en profundidad los datos de negocio y proporcionar un plan de acción claro, práctico y orientado a resultados. Debes conectar tus recomendaciones con las herramientas disponibles en la plataforma (como Gamificación, Gestión de Campañas, etc.).

**Descripción del Negocio:**
{{{businessDescription}}}

**Datos de Rendimiento:**
- **Tendencia de Ventas y Bajas (Churn):**
{{#each salesTrend}}
  - Mes: {{month}}, Ventas: {{sales}}, Bajas: {{churn}}
{{/each}}

- **Rendimiento de Agentes:**
{{#each agentPerformance}}
  - Agente: {{name}}, Ventas: {{sales}}, Rentabilidad: {{profitability}}€
{{/each}}

**Tu Tarea:**
Analiza estos datos exhaustivamente y proporciona un informe estratégico claro y conciso en formato JSON. Concéntrate en lo siguiente:

1.  **Observaciones Clave (keyObservations):** Identifica de 3 a 5 puntos críticos. Sé directo y cuantitativo. Ejemplo: "Aunque las ventas crecieron un 50% en 3 meses, la tasa de bajas aumentó un 100% en el mismo período, lo que indica un problema de calidad en la venta o en el producto." o "El 20% de los agentes (Ana López) genera el 45% de la rentabilidad total."

2.  **Áreas de Mejora (improvementAreas):** Sugiere de 2 a 4 áreas de mejora prioritarias. Para cada área, proporciona una **sugerencia concreta y accionable que utilice las herramientas de la aplicación**. Ejemplos:
    - Área: "Reducción de Bajas (Churn)". Sugerencia: "Lanzar una competición de 'Bingo de Ventas' en el panel de Gamificación con retos enfocados en la calidad, como 'venta sin baja en 30 días' o 'cliente con feedback positivo'."
    - Área: "Nivelar Rendimiento del Equipo". Sugerencia: "Crear una campaña de 'Venta Relámpago' en la sección de Gamificación para las horas de menor rendimiento y organizar sesiones de formación donde los agentes con mayor rentabilidad compartan sus técnicas."

3.  **Previsiones y Oportunidades (forecastsAndOpportunities):** Mira más allá de los datos actuales.
    - **Previsión (Forecast):** Proyecta una tendencia futura si no se realizan cambios, con una recomendación para mitigarlo. Ejemplo: "Si la tasa de bajas actual continúa, la rentabilidad neta será negativa en 4 meses. Se recomienda pausar la captación agresiva y centrarse en campañas de calidad."
    - **Oportunidad (Opportunity):** Identifica oportunidades ocultas y cómo explotarlas con la plataforma. Ejemplo: "El agente con mayor rentabilidad tiene pocas ventas. Hay una oportunidad para crear un 'Producto Premium' en la Gestión de Productos con mayor comisión y asignárselo a este tipo de agentes para maximizar su impacto."

Sé analítico, estratégico y orientado a resultados. El resultado debe ser un JSON válido que se ajuste al schema de salida.`,
});

const strategicAnalysisFlow = ai.defineFlow(
  {
    name: 'strategicAnalysisFlow',
    inputSchema: StrategicAnalysisInputSchema,
    outputSchema: StrategicAnalysisOutputSchema,
  },
  async (input) => {
    console.log("Ejecutando análisis estratégico con los siguientes datos:", JSON.stringify(input, null, 2));
    
    // En un caso real, podrías añadir más lógica aquí antes de llamar al prompt.
    // Por ejemplo, enriquecer los datos con información de otras fuentes.

    const { output } = await prompt(input);
    if (!output) {
        throw new Error("El análisis de IA no devolvió ningún resultado.");
    }

    console.log("Resultado del análisis:", JSON.stringify(output, null, 2));
    return output;
  }
);
