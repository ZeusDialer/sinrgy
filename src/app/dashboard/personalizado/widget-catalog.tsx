

"use client";

import { QualityChart, ProfitabilityChart, AgentConversionChart, ChurnChart } from './charts';
import { kpiRenderers } from './kpi-renderers';


export type KpiCategory = 'General' | 'Ventas' | 'CS' | 'Híbrido';

export type Widget = {
  id: string;
  title: string;
  description: string;
  category: KpiCategory;
  minW: number;
  minH: number;
  source: string;
  isEconomic?: boolean;
  isChart?: boolean;
};

export const PlaceholderChart = ({ title, data }: { title: string, data?: any }) => {
  // Determine which real chart component to render based on the title
  if (title.includes('Calidad') || title.includes('Cumplimiento')) {
    return <QualityChart data={data} />;
  }
  if (title.includes('Rentabilidad')) {
    return <ProfitabilityChart data={data} />;
  }
   if (title.includes('Conversión') || title.includes('Cierre')) {
    return <AgentConversionChart data={data} />;
  }
   if (title.includes('Devoluciones') || title.includes('Retención')) {
    return <ChurnChart data={data} />;
  }
  // Fallback for unhandled chart types
  return (
    <div className="flex items-center justify-center h-full text-muted-foreground border-2 border-dashed rounded-lg">
      <p>Gráfico: {title}</p>
    </div>
  );
};


// 1. Catálogo de Widgets (Single Source of Truth) - COMPLETO
// =================================================================
export const WIDGET_CATALOG = [
    // Original KPIs
    { id: 'kpi_total_pedidos', title: "Total Pedidos (Mes)", description: "Número total de pedidos generados en el período seleccionado.", category: 'Ventas', minW: 2, minH: 4, source: 'crm' },
    { id: 'kpi_cumplimiento', title: "Cumplimiento de Envío", description: "Porcentaje de pedidos enviados respecto a los generados.", category: 'Ventas', minW: 2, minH: 4, source: 'crm' },
    { id: 'kpi_llamadas_atendidas', title: "Llamadas Atendidas", description: "Total de llamadas contestadas por los agentes.", category: 'Ventas', minW: 2, minH: 4, source: 'vicidial'},
    { id: 'kpi_conversion_global', title: "Conversión Global (%)", description: "Porcentaje de llamadas atendidas que resultan en venta.", category: 'Ventas', minW: 2, minH: 4, source: 'vicidial'},
    { id: 'chart_quality', title: "Calidad (Ventas vs Incidencias)", description: "Comparativa visual entre el número de ventas y el número de incidencias o devoluciones.", minW: 4, minH: 8, source: 'crm', isChart: true, category: 'Ventas' },
    { id: 'chart_profitability', title: "Rentabilidad (Ingresos vs Costes)", description: "Visualización de los ingresos generados contra los costes operativos para determinar la rentabilidad.", minW: 4, minH: 8, source: 'crm', isChart: true, category: 'General', isEconomic: true },

    // New Financial KPIs
    { id: 'ingresos_totales', title: "Ingresos totales", description: "Total generado por ventas o servicios. Fórmula: Σ ingresos de todas las ventas.", category: 'General', minW: 2, minH: 4, source: 'CRM/ERP', isEconomic: true },
    { id: 'coste_total_operativo', title: "Coste total operativo", description: "Gastos de personal, infraestructura y telecom. Fórmula: Sueldos + beneficios + alquiler + telecom.", category: 'General', minW: 2, minH: 4, source: 'ERP / Vicidial', isEconomic: true },
    { id: 'margen_bruto', title: "Margen bruto", description: "Ingreso – coste directo. Fórmula: Ingreso total – costes directos.", category: 'General', minW: 4, minH: 8, source: 'CRM/ERP + Vicidial', isEconomic: true, isChart: true },
    { id: 'margen_neto', title: "Margen neto", description: "Beneficio total después de todos los gastos. Fórmula: Ingreso total – coste total operativo.", category: 'General', minW: 4, minH: 8, source: 'CRM/ERP', isEconomic: true, isChart: true },
    { id: 'ciclo_conversion_financiero', title: "Ciclo de conversión financiero", description: "Tiempo desde contacto hasta cobro. Fórmula: Fecha cobro – Fecha primer contacto.", category: 'General', minW: 2, minH: 4, source: 'CRM/ERP' },
    { id: 'tasa_recuperacion_cartera', title: "Tasa de recuperación de cartera", description: "% de ingresos cobrados sobre facturado. Fórmula: Ingreso cobrado / total facturado.", category: 'General', minW: 2, minH: 4, source: 'ERP', isEconomic: true },
    { id: 'eficiencia_gasto_operativo', title: "Eficiencia del gasto operativo", description: "% coste vs ingresos. Fórmula: Coste total operativo / ingresos totales.", category: 'General', minW: 2, minH: 4, source: 'ERP + CRM', isEconomic: true },
    { id: 'roi_por_campaña', title: "ROI por campaña", description: "Rentabilidad de campañas. Fórmula: (Ingresos campaña – Coste campaña) / Coste campaña.", category: 'Ventas', minW: 4, minH: 8, source: 'CRM/ERP + Vicidial', isEconomic: true, isChart: true },
    { id: 'coste_por_lead_calificado', title: "Coste por lead calificado", description: "Costo de leads que cumplen criterios. Fórmula: Coste total operativo / nº leads calificados.", category: 'Ventas', minW: 2, minH: 4, source: 'CRM/ERP + Vicidial', isEconomic: true },
    { id: 'coste_por_oportunidad_generada', title: "Coste por oportunidad generada", description: "Costo por oportunidad de venta. Fórmula: Coste total operativo / nº oportunidades.", category: 'Ventas', minW: 2, minH: 4, source: 'CRM/ERP', isEconomic: true },
    { id: 'ingreso_por_agente', title: "Ingreso por agente", description: "Total generado por cada agente. Fórmula: Σ ventas del agente.", category: 'Ventas', minW: 4, minH: 8, source: 'CRM + Vicidial', isEconomic: true, isChart: true },
    { id: 'valor_promedio_venta_llamada', title: "Valor promedio de venta por llamada", description: "Ingreso promedio por llamada efectiva que cierra venta. Fórmula: Ingreso total ventas / llamadas que generan venta.", category: 'Ventas', minW: 2, minH: 4, source: 'CRM + Vicidial', isEconomic: true },
    { id: 'coste_por_venta', title: "Coste por venta (CPS)", description: "Costo promedio de cada venta. Fórmula: (Coste operativo + coste llamadas) / nº ventas.", category: 'Ventas', minW: 2, minH: 4, source: 'Vicidial + ERP', isEconomic: true },
    { id: 'margen_por_venta', title: "Margen por venta", description: "Beneficio neto por venta. Fórmula: Ingreso venta – coste directo – coste llamada.", category: 'Ventas', minW: 2, minH: 4, source: 'CRM + Vicidial', isEconomic: true },
    { id: 'cac_por_canal', title: "CAC por canal", description: "Coste de adquisición por cliente. Fórmula: (Coste marketing + llamadas) / nº clientes nuevos.", category: 'Ventas', minW: 2, minH: 4, source: 'Vicidial + CRM', isEconomic: true },
    { id: 'ratio_cierre_agente', title: "Ratio de cierre por agente", description: "Eficiencia de ventas por agente. Fórmula: Ventas cerradas / oportunidades gestionadas.", category: 'Ventas', minW: 4, minH: 8, source: 'CRM + Vicidial', isChart: true },
    { id: 'comisiones_vs_ingresos', title: "Comisiones vs ingresos", description: "% de ingresos pagados en comisiones. Fórmula: Comisiones pagadas / Ingresos totales.", category: 'Ventas', minW: 2, minH: 4, source: 'ERP', isEconomic: true },
    { id: 'coste_recontacto', title: "Coste de recontacto", description: "Costo por seguimiento de leads. Fórmula: Nº llamadas de seguimiento × coste por llamada.", category: 'Ventas', minW: 2, minH: 4, source: 'Vicidial + ERP', isEconomic: true },
    { id: 'coste_por_lead_perdido', title: "Coste por lead perdido", description: "Impacto financiero de leads no contactados. Fórmula: Nº leads perdidos × ingreso promedio.", category: 'Ventas', minW: 2, minH: 4, source: 'CRM + Vicidial', isEconomic: true },
    { id: 'coste_capacitacion_agente', title: "Coste de capacitación por agente", description: "ROI de formación. Fórmula: Coste capacitación / ingresos generados por agente.", category: 'Ventas', minW: 2, minH: 4, source: 'ERP + CRM', isEconomic: true },
    { id: 'tasa_conversion_leads', title: "Tasa de conversión de leads", description: "% de leads que se convierten en ventas. Fórmula: Leads convertidos / leads totales.", category: 'Ventas', minW: 4, minH: 8, source: 'CRM + Vicidial', isChart: true },
    { id: 'ingreso_recurrente_proyectado', title: "Ingreso recurrente proyectado", description: "Estimación de ingresos futuros por clientes. Fórmula: Σ ingresos recurrentes proyectados.", category: 'Ventas', minW: 2, minH: 4, source: 'CRM', isEconomic: true },
    { id: 'coste_cancelaciones', title: "Coste de cancelaciones", description: "Impacto financiero de ventas canceladas. Fórmula: Nº cancelaciones × valor promedio venta.", category: 'Ventas', minW: 2, minH: 4, source: 'CRM', isEconomic: true },
    { id: 'ratio_ventas_campaña', title: "Ratio de ventas por campaña", description: "Rentabilidad relativa de campañas. Fórmula: Ingresos campaña / Coste campaña.", category: 'Ventas', minW: 2, minH: 4, source: 'CRM + Vicidial', isEconomic: true },
    { id: 'coste_por_ticket', title: "Coste por ticket/incidente", description: "Costo promedio de cada ticket de soporte. Fórmula: (Coste operativo + telecom) / nº tickets resueltos.", category: 'CS', minW: 2, minH: 4, source: 'CRM + Vicidial', isEconomic: true },
    { id: 'coste_resolucion_fcr', title: "Coste por resolución FCR", description: "Costo de resolver en primer contacto. Fórmula: (Coste operativo + telecom) / nº tickets FCR.", category: 'CS', minW: 2, minH: 4, source: 'CRM + Vicidial', isEconomic: true },
    { id: 'coste_cliente_retenido', title: "Costo por cliente retenido", description: "Costo promedio de retener cliente. Fórmula: Coste soporte / nº clientes retenidos.", category: 'CS', minW: 2, minH: 4, source: 'CRM + Vicidial', isEconomic: true },
    { id: 'clv_ajustado', title: "CLV ajustado", description: "Valor de vida del cliente considerando costes. Fórmula: (Ingreso proyectado – Costes soporte) × tiempo cliente.", category: 'CS', minW: 2, minH: 4, source: 'CRM + Vicidial', isEconomic: true },
    { id: 'coste_canal_soporte', title: "Coste por canal de soporte", description: "Coste por tipo de canal. Fórmula: Coste operativo / tickets por canal.", category: 'CS', minW: 2, minH: 4, source: 'CRM + Vicidial', isEconomic: true },
    { id: 'coste_reclamaciones', title: "Coste de reclamaciones", description: "Coste asociado a quejas. Fórmula: (Coste operativo + llamadas) / nº reclamaciones.", category: 'CS', minW: 2, minH: 4, source: 'CRM + Vicidial', isEconomic: true },
    { id: 'coste_escalamiento_casos', title: "Coste por escalamiento de casos", description: "Coste de atender incidencias complejas. Fórmula: Coste tickets escalados / nº tickets escalados.", category: 'CS', minW: 2, minH: 4, source: 'CRM + Vicidial', isEconomic: true },
    { id: 'tasa_retencion_clientes', title: "Tasa de retención de clientes", description: "% clientes que continúan. Fórmula: Clientes retenidos / total clientes.", category: 'CS', minW: 4, minH: 8, source: 'CRM', isChart: true },
    { id: 'coste_abandono_cliente', title: "Coste de abandono de cliente", description: "Pérdida por clientes que dejan la empresa. Fórmula: Clientes perdidos × CLV promedio.", category: 'CS', minW: 2, minH: 4, source: 'CRM', isEconomic: true },
    { id: 'tiempo_promedio_gestion_ticket', title: "Tiempo promedio de gestión de ticket", description: "Duración media de atención. Fórmula: Σ duración de tickets / nº tickets.", category: 'CS', minW: 2, minH: 4, source: 'Vicidial + CRM' },
    { id: 'coste_por_agente', title: "Coste por agente", description: "Coste promedio de cada agente. Fórmula: Coste total operativo / nº agentes.", category: 'Híbrido', minW: 2, minH: 4, source: 'ERP / Vicidial', isEconomic: true },
    { id: 'coste_por_llamada', title: "Coste por llamada", description: "Costo de todas las llamadas realizadas. Fórmula: Coste total operativo / total llamadas.", category: 'Híbrido', minW: 2, minH: 4, source: 'Vicidial + ERP', isEconomic: true },
    { id: 'coste_por_llamada_efectiva', title: "Coste por llamada efectiva", description: "Costo de llamadas con contacto real. Fórmula: Coste total operativo / llamadas efectivas.", category: 'Híbrido', minW: 2, minH: 4, source: 'Vicidial + ERP', isEconomic: true },
    { id: 'coste_por_cliente_contactado', title: "Coste por cliente contactado", description: "Costo promedio por cliente contactado. Fórmula: Coste total operativo / nº clientes contactados.", category: 'Híbrido', minW: 2, minH: 4, source: 'Vicidial + CRM', isEconomic: true },
    { id: 'perdida_abandono_llamadas', title: "Pérdida por abandonos de llamadas", description: "Impacto financiero de llamadas perdidas. Fórmula: Nº llamadas perdidas × ingreso promedio por llamada.", category: 'Híbrido', minW: 2, minH: 4, source: 'Vicidial + CRM', isEconomic: true },
    { id: 'coste_telecom_minuto', title: "Coste de telecomunicaciones por minuto", description: "Costo por minuto de llamada. Fórmula: Total factura telecom / total minutos de llamada.", category: 'Híbrido', minW: 2, minH: 4, source: 'Vicidial + ERP', isEconomic: true },
    { id: 'eficiencia_financiera_ivr', title: "Eficiencia financiera IVR", description: "Impacto económico de IVR automatizado. Fórmula: (Coste llamadas reducidas × coste por llamada) / ingreso generado.", category: 'Híbrido', minW: 2, minH: 4, source: 'Vicidial + CRM', isEconomic: true },
    { id: 'coste_inactividad_agentes', title: "Coste de inactividad de agentes", description: "Costo por tiempo no productivo. Fórmula: (Tiempo disponible – tiempo en llamadas) × coste por hora.", category: 'Híbrido', minW: 2, minH: 4, source: 'Vicidial + ERP', isEconomic: true },
    { id: 'coste_oportunidades_perdidas', title: "Costo de oportunidades perdidas", description: "Pérdida por leads no contactados. Fórmula: Leads no contactados × ingreso promedio por lead.", category: 'Híbrido', minW: 2, minH: 4, source: 'CRM + Vicidial', isEconomic: true },
    { id: 'coste_minuto_efectiva_vs_ingreso', title: "Coste por minuto de llamada efectiva vs ingreso", description: "Rentabilidad por minuto de contacto. Fórmula: Ingreso generado / minutos efectivos de llamada.", category: 'Híbrido', minW: 2, minH: 4, source: 'CRM + Vicidial', isEconomic: true },
    { id: 'roi_multicanal', title: "ROI multicanal", description: "Retorno de campañas combinadas. Fórmula: (Ingresos campaña – coste total multicanal) / coste total.", category: 'Híbrido', minW: 4, minH: 8, source: 'CRM + Vicidial', isEconomic: true, isChart: true },
    { id: 'margen_neto_agente', title: "Margen neto por agente", description: "Rentabilidad de cada agente. Fórmula: Ingreso agente – coste total agente.", category: 'Híbrido', minW: 4, minH: 8, source: 'CRM + Vicidial', isEconomic: true, isChart: true },
    { id: 'tiempo_promedio_llamada_vs_ingreso', title: "Tiempo promedio de llamada vs ingreso", description: "Relación entre duración de llamadas y valor. Fórmula: Ingreso por agente / minutos totales de llamada.", category: 'Híbrido', minW: 2, minH: 4, source: 'Vicidial + CRM' },
    { id: 'ingreso_cliente_atendido', title: "Ingreso por cliente atendido", description: "Valor promedio por cliente contactado. Fórmula: Ingreso total / clientes contactados.", category: 'Híbrido', minW: 2, minH: 4, source: 'CRM + Vicidial', isEconomic: true },
    { id: 'coste_minuto_atencion', title: "Coste por minuto de atención", description: "Coste promedio por minuto en atención. Fórmula: Coste operativo / minutos totales atención.", category: 'Híbrido', minW: 2, minH: 4, source: 'Vicidial + ERP', isEconomic: true },
    { id: 'eficiencia_financiera_agente', title: "Eficiencia financiera por agente", description: "Relación ingresos vs coste. Fórmula: Ingreso agente / coste total agente.", category: 'Híbrido', minW: 4, minH: 8, source: 'CRM + Vicidial', isEconomic: true, isChart: true },
] as const;


// Registro de componentes para cada widget
export const WIDGET_COMPONENTS: Record<string, React.FC<any>> = Object.fromEntries(
  WIDGET_CATALOG.map(widget => {
    return [widget.id, kpiRenderers[widget.id] || ((props: any) => <PlaceholderChart {...props} title={widget.title} />)];
  })
);
