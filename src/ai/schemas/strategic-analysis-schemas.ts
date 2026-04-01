/**
 * @fileOverview Schemas y tipos para los flujos de análisis estratégico y financiero.
 * Define la estructura de datos de entrada y salida para los análisis.
 */

import { z } from 'zod';

// --- Schemas para Análisis de Rendimiento (Ventas y Bajas) ---

const SalesDataSchema = z.object({
  month: z.string(),
  sales: z.number(),
  churn: z.number(),
});

const AgentPerformanceSchema = z.object({
    name: z.string(),
    sales: z.number(),
    profitability: z.number(),
});

export const StrategicAnalysisInputSchema = z.object({
  businessDescription: z.string().describe("Breve descripción del negocio y sus objetivos."),
  salesTrend: z.array(SalesDataSchema).describe("Tendencia de ventas y bajas de los últimos meses."),
  agentPerformance: z.array(AgentPerformanceSchema).describe("Rendimiento individual de los agentes."),
});
export type StrategicAnalysisInput = z.infer<typeof StrategicAnalysisInputSchema>;

export const StrategicAnalysisOutputSchema = z.object({
  keyObservations: z.array(z.string()).describe("Las 3-5 observaciones más importantes y directas extraídas de los datos."),
  improvementAreas: z.array(z.object({
    area: z.string().describe("El área de mejora, ej: 'Formación de Agentes' o 'Estrategia de Producto'."),
    suggestion: z.string().describe("La sugerencia concreta y accionable."),
  })).describe("Una lista de 2-4 áreas de mejora críticas con sugerencias específicas."),
  forecastsAndOpportunities: z.array(z.object({
      type: z.enum(['Forecast', 'Opportunity']),
      prediction: z.string().describe("La previsión o la oportunidad detectada."),
      recommendation: z.string().describe("La recomendación asociada a esa previsión u oportunidad."),
  })).describe("Una lista de previsiones futuras y/o nuevas oportunidades de negocio basadas en los datos."),
});
export type StrategicAnalysisOutput = z.infer<typeof StrategicAnalysisOutputSchema>;


// --- Schemas para Análisis Financiero ---

const ExpenseItemSchema = z.object({
    category: z.string().describe("Categoría del gasto (ej: Nóminas, Marketing, Alquiler)."),
    amount: z.number().describe("Importe del gasto en euros."),
});

export const FinancialAnalysisInputSchema = z.object({
    revenue: z.number().describe("Ingresos totales brutos del período."),
    expenses: z.array(ExpenseItemSchema).describe("Lista desglosada de los principales gastos."),
    cac: z.number().describe("Coste de Adquisición de Cliente (CAC) medio."),
    ltv: z.number().describe("Valor de Vida del Cliente (LTV) medio."),
});
export type FinancialAnalysisInput = z.infer<typeof FinancialAnalysisInputSchema>;


export const FinancialAnalysisOutputSchema = z.object({
  financialDiagnosis: z.array(z.string()).describe("Las 2-3 observaciones más importantes sobre la salud financiera del negocio."),
  costOptimizationAreas: z.array(z.object({
    area: z.string().describe("El área de optimización de costes, ej: 'Costes Tecnológicos'."),
    suggestion: z.string().describe("La sugerencia concreta y accionable para reducir costes."),
  })).describe("Una lista de 2-3 áreas prioritarias para optimizar gastos."),
  growthStrategies: z.array(z.object({
      strategy: z.string().describe("El nombre de la estrategia de crecimiento, ej: 'Programa de Up-selling'."),
      recommendation: z.string().describe("La recomendación detallada para implementar la estrategia."),
  })).describe("Una lista de 1-2 estrategias para aumentar la rentabilidad."),
});
export type FinancialAnalysisOutput = z.infer<typeof FinancialAnalysisOutputSchema>;
