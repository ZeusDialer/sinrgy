
'use server';
/**
 * @fileOverview Flujo de IA para realizar un análisis financiero del negocio.
 *
 * - runFinancialAnalysis - Una función que analiza los datos financieros y devuelve insights.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { 
    FinancialAnalysisInputSchema, 
    FinancialAnalysisOutputSchema,
    type FinancialAnalysisInput,
    type FinancialAnalysisOutput
} from '@/ai/schemas/strategic-analysis-schemas';
import { googleAI } from '@genkit-ai/googleai';


export async function runFinancialAnalysis(input: FinancialAnalysisInput): Promise<FinancialAnalysisOutput> {
  return financialAnalysisFlow(input);
}

const prompt = ai.definePrompt({
  name: 'financialAnalysisPrompt',
  input: { schema: z.object({ ...FinancialAnalysisInputSchema.shape, ltvCacRatio: z.union([z.string(), z.number()]) }) },
  output: { schema: FinancialAnalysisOutputSchema },
  model: googleAI.model('gemini-1.5-flash'),
  prompt: `Actúa como un Director Financiero (CFO) experto en la operativa de Call Centers. Tu misión es analizar los datos financieros proporcionados y entregar un informe estratégico claro y accionable para mejorar la salud económica del negocio.

**Datos Financieros:**
- **Ingresos Totales (brutos):** {{revenue}}€
- **Desglose de Gastos:**
{{#each expenses}}
  - Categoría: {{category}}, Coste: {{amount}}€
{{/each}}
- **Coste de Adquisición de Cliente (CAC) Estimado:** {{cac}}€
- **Valor de Vida del Cliente (LTV) Estimado:** {{ltv}}€
- **Ratio LTV/CAC:** {{ltvCacRatio}}

**Tu Tarea:**
Analiza estos datos y proporciona un informe financiero en formato JSON. Concéntrate en lo siguiente:

1.  **Diagnóstico Financiero (financialDiagnosis):** Identifica de 2 a 3 puntos críticos sobre la salud financiera. Sé directo. Ejemplo: "El coste de nóminas representa el 60% de los gastos totales, lo cual es elevado y reduce el margen bruto." o "El ratio LTV/CAC es de {{ltvCacRatio}}, lo cual es saludable, pero podría mejorar si se reduce el CAC."

2.  **Áreas de Optimización de Costes (costOptimizationAreas):** Sugiere 2-3 áreas prioritarias para reducir costes o mejorar la eficiencia del gasto, con acciones concretas. Ejemplo:
    - Área: "Optimización de Costes Tecnológicos". Sugerencia: "Auditar las licencias de software por usuario. Considerar planes de pago anual para herramientas SaaS críticas para obtener descuentos."
    - Área: "Eficiencia del Gasto en Marketing". Sugerencia: "Analizar el CAC por campaña. Pausar las campañas con el CAC más alto y redistribuir el presupuesto a las más rentables."

3.  **Estrategias de Crecimiento Rentable (growthStrategies):** Propón 1-2 estrategias para aumentar los ingresos sin disparar los costes. Ejemplo:
    - Estrategia: "Programa de Up-selling y Cross-selling". Sugerencia: "Crear un bonus específico en la 'Gestión de Productos' para los agentes que consigan un 'upsell'. Esto aumenta el LTV sin incrementar el CAC."
    - Estrategia: "Mejora del Margen por Venta". Sugerencia: "Identificar los productos o servicios con mayor margen y crear una 'Carrera de Ventas' en Gamificación enfocada exclusivamente en esos productos durante un mes."

Sé analítico, cuantitativo y práctico. El resultado debe ser un JSON válido que se ajuste al schema de salida.`,
});

const financialAnalysisFlow = ai.defineFlow(
  {
    name: 'financialAnalysisFlow',
    inputSchema: FinancialAnalysisInputSchema,
    outputSchema: FinancialAnalysisOutputSchema,
  },
  async (input) => {
    console.log("Ejecutando análisis financiero con los siguientes datos:", JSON.stringify(input, null, 2));
    
    const ltvCacRatio = input.cac > 0 ? (input.ltv / input.cac).toFixed(2) : 'N/A';

    const { output } = await prompt({
        ...input,
        ltvCacRatio: ltvCacRatio
    });

    if (!output) {
        throw new Error("El análisis de IA no devolvió ningún resultado.");
    }

    console.log("Resultado del análisis financiero:", JSON.stringify(output, null, 2));
    return output;
  }
);
