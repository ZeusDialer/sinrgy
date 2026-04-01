
"use client";

import { BarChart, Bar, Line, ComposedChart, CartesianGrid, XAxis, YAxis, Legend } from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";

// --- Chart Components ---

// Gráfico de Calidad (Ventas vs. Incidencias)
const qualityChartConfig = {
  pedidos: { label: "Pedidos", color: "hsl(var(--chart-1))" },
  incidencias: { label: "Incidencias", color: "hsl(var(--destructive))" },
};
export const QualityChart = ({ data }: { data: any[] }) => (
    <ChartContainer config={qualityChartConfig} className="min-h-[200px] w-full">
        <BarChart accessibilityLayer data={data}>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="month" tickLine={false} tickMargin={10} axisLine={false} />
            <YAxis />
            <ChartTooltip content={<ChartTooltipContent />} />
            <Legend />
            <Bar dataKey="pedidos" fill="var(--color-pedidos)" radius={4} />
            <Bar dataKey="incidencias" fill="var(--color-incidencias)" radius={4} />
        </BarChart>
    </ChartContainer>
);

// Gráfico de Rentabilidad (Ingresos vs. Costes)
const profitabilityChartConfig = {
  ingresos: { label: "Ingresos (€)", color: "hsl(var(--chart-2))" },
  costes: { label: "Costes (€)", color: "hsl(var(--chart-5))" },
};
export const ProfitabilityChart = ({ data }: { data: any[] }) => (
     <ChartContainer config={profitabilityChartConfig} className="min-h-[200px] w-full">
        <BarChart accessibilityLayer data={data}>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="month" tickLine={false} tickMargin={10} axisLine={false} />
            <YAxis tickFormatter={(value) => `€${value / 1000}k`} />
            <ChartTooltip content={<ChartTooltipContent />} />
            <Legend />
            <Bar dataKey="ingresos" fill="var(--color-ingresos)" radius={4} />
            <Bar dataKey="costes" fill="var(--color-costes)" radius={4} />
        </BarChart>
    </ChartContainer>
);

// Gráfico de Conversión por Agente
const agentConversionChartConfig = {
  conversion: { label: "Conversión (%)", color: "hsl(var(--chart-3))" },
};
export const AgentConversionChart = ({ data }: { data: any[] }) => (
    <ChartContainer config={agentConversionChartConfig} className="min-h-[200px] w-full">
        <BarChart accessibilityLayer data={data}>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="agent" tickLine={false} tickMargin={10} axisLine={false} />
            <YAxis unit="%" />
            <ChartTooltip content={<ChartTooltipContent />} />
            <Bar dataKey="conversion" fill="var(--color-conversion)" radius={4} />
        </BarChart>
    </ChartContainer>
);


// Gráfico de Devoluciones por Antigüedad
const churnChartConfig = {
    devoluciones: { label: "Nº de Devoluciones", color: "hsl(var(--chart-5))" },
};
export const ChurnChart = ({ data }: { data: any[] }) => (
    <ChartContainer config={churnChartConfig} className="min-h-[250px] w-full">
        <BarChart accessibilityLayer data={data} layout="vertical">
            <CartesianGrid horizontal={false} />
            <YAxis dataKey="antiquity" type="category" tickLine={false} axisLine={false} tickMargin={10} />
            <XAxis type="number" dataKey="devoluciones" />
            <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="line" />} />
            <Bar dataKey="devoluciones" fill="var(--color-devoluciones)" radius={5} />
        </BarChart>
    </ChartContainer>
);


// Placeholder para otros gráficos
export const PlaceholderChart = ({ title }: { title: string }) => (
    <div className="flex items-center justify-center h-full text-muted-foreground border-2 border-dashed rounded-lg">
        <p>Gráfico: {title}</p>
    </div>
);
