
"use client";

// --- KPI Widget Component ---
const KpiWidget = ({ title, value, dataKey, data }: { title: string, value?: string | number, dataKey: string, data?: any }) => {
    const displayValue = value ?? data?.kpis?.[dataKey] ?? '...';
    return (
        <div className="flex flex-col items-center justify-center h-full text-center">
            <div className="text-4xl font-bold text-primary">{displayValue}</div>
            <div className="text-sm text-muted-foreground mt-1">{title}</div>
        </div>
    );
};

export const kpiRenderers: Record<string, React.FC<any>> = {
    ingresos_totales: (props: any) => <KpiWidget {...props} title="Ingresos Totales" dataKey="ingresos_totales" />,
    coste_total_operativo: (props: any) => <KpiWidget {...props} title="Coste Total Operativo" dataKey="coste_total_operativo" />,
    coste_por_agente: (props: any) => <KpiWidget {...props} title="Coste por Agente" dataKey="coste_por_agente" />,
    coste_por_llamada: (props: any) => <KpiWidget {...props} title="Coste por Llamada" dataKey="coste_por_llamada" />,
    coste_por_llamada_efectiva: (props: any) => <KpiWidget {...props} title="Coste por Llamada Efectiva" dataKey="coste_por_llamada_efectiva" />,
    ciclo_conversion_financiero: (props: any) => <KpiWidget {...props} title="Ciclo Conversión Financiero" dataKey="ciclo_conversion_financiero" />,
    coste_por_cliente_contactado: (props: any) => <KpiWidget {...props} title="Coste por Cliente Contactado" dataKey="coste_por_cliente_contactado" />,
    coste_por_lead_calificado: (props: any) => <KpiWidget {...props} title="Coste por Lead Calificado" dataKey="coste_por_lead_calificado" />,
    coste_por_oportunidad_generada: (props: any) => <KpiWidget {...props} title="Coste por Oportunidad Generada" dataKey="coste_por_oportunidad_generada" />,
    tasa_recuperacion_cartera: (props: any) => <KpiWidget {...props} title="Tasa Recuperación Cartera" dataKey="tasa_recuperacion_cartera" />,
    perdida_abandono_llamadas: (props: any) => <KpiWidget {...props} title="Pérdida por Abandono" dataKey="perdida_abandono_llamadas" />,
    coste_telecom_minuto: (props: any) => <KpiWidget {...props} title="Coste Telecom / Minuto" dataKey="coste_telecom_minuto" />,
    valor_promedio_venta_llamada: (props: any) => <KpiWidget {...props} title="Valor Venta / Llamada" dataKey="valor_promedio_venta_llamada" />,
    coste_por_venta: (props: any) => <KpiWidget {...props} title="Coste por Venta (CPS)" dataKey="coste_por_venta" />,
    margen_por_venta: (props: any) => <KpiWidget {...props} title="Margen por Venta" dataKey="margen_por_venta" />,
    cac_por_canal: (props: any) => <KpiWidget {...props} title="CAC por Canal" dataKey="cac_por_canal" />,
    comisiones_vs_ingresos: (props: any) => <KpiWidget {...props} title="Comisiones vs Ingresos" dataKey="comisiones_vs_ingresos" />,
    coste_recontacto: (props: any) => <KpiWidget {...props} title="Coste de Recontacto" dataKey="coste_recontacto" />,
    coste_por_ticket: (props: any) => <KpiWidget {...props} title="Coste por Ticket" dataKey="coste_por_ticket" />,
    coste_resolucion_fcr: (props: any) => <KpiWidget {...props} title="Coste por Resolución FCR" dataKey="coste_resolucion_fcr" />,
    coste_cliente_retenido: (props: any) => <KpiWidget {...props} title="Costo por Cliente Retenido" dataKey="coste_cliente_retenido" />,
    clv_ajustado: (props: any) => <KpiWidget {...props} title="CLV Ajustado" dataKey="clv_ajustado" />,
    coste_canal_soporte: (props: any) => <KpiWidget {...props} title="Coste por Canal de Soporte" dataKey="coste_canal_soporte" />,
    coste_reclamaciones: (props: any) => <KpiWidget {...props} title="Coste de Reclamaciones" dataKey="coste_reclamaciones" />,
    eficiencia_financiera_ivr: (props: any) => <KpiWidget {...props} title="Eficiencia Financiera IVR" dataKey="eficiencia_financiera_ivr" />,
    coste_inactividad_agentes: (props: any) => <KpiWidget {...props} title="Coste Inactividad Agentes" dataKey="coste_inactividad_agentes" />,
    coste_oportunidades_perdidas: (props: any) => <KpiWidget {...props} title="Coste Oportunidades Perdidas" dataKey="coste_oportunidades_perdidas" />,
    coste_minuto_efectiva_vs_ingreso: (props: any) => <KpiWidget {...props} title="Coste Minuto vs Ingreso" dataKey="coste_minuto_efectiva_vs_ingreso" />,
    tiempo_promedio_llamada_vs_ingreso: (props: any) => <KpiWidget {...props} title="Tiempo Llamada vs Ingreso" dataKey="tiempo_promedio_llamada_vs_ingreso" />,
    coste_por_lead_perdido: (props: any) => <KpiWidget {...props} title="Coste por Lead Perdido" dataKey="coste_por_lead_perdido" />,
    coste_capacitacion_agente: (props: any) => <KpiWidget {...props} title="Coste Capacitación Agente" dataKey="coste_capacitacion_agente" />,
    ingreso_recurrente_proyectado: (props: any) => <KpiWidget {...props} title="Ingreso Recurrente Proyectado" dataKey="ingreso_recurrente_proyectado" />,
    coste_escalamiento_casos: (props: any) => <KpiWidget {...props} title="Coste Escalado de Casos" dataKey="coste_escalamiento_casos" />,
    eficiencia_gasto_operativo: (props: any) => <KpiWidget {...props} title="Eficiencia Gasto Operativo" dataKey="eficiencia_gasto_operativo" />,
    coste_cancelaciones: (props: any) => <KpiWidget {...props} title="Coste de Cancelaciones" dataKey="coste_cancelaciones" />,
    ratio_ventas_campaña: (props: any) => <KpiWidget {...props} title="Ratio Ventas por Campaña" dataKey="ratio_ventas_campaña" />,
    ingreso_cliente_atendido: (props: any) => <KpiWidget {...props} title="Ingreso por Cliente Atendido" dataKey="ingreso_cliente_atendido" />,
    coste_abandono_cliente: (props: any) => <KpiWidget {...props} title="Coste Abandono de Cliente" dataKey="coste_abandono_cliente" />,
    tiempo_promedio_gestion_ticket: (props: any) => <KpiWidget {...props} title="Tiempo Gestión Ticket" dataKey="tiempo_promedio_gestion_ticket" />,
    coste_minuto_atencion: (props: any) => <KpiWidget {...props} title="Coste por Minuto de Atención" dataKey="coste_minuto_atencion" />,
};

