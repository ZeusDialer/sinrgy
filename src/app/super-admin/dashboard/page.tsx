
"use client";

import * as React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";

// Mock Data
const mockData = {
    totalClients: 15,
    activeUsers: 250,
    totalRevenue: 45000, // Monthly recurring revenue
    salesByClient: [
        { client: 'Cliente A', sales: 1200, profit: 300 },
        { client: 'Cliente B', sales: 950, profit: 210 },
        { client: 'Cliente C', sales: 1500, profit: 450 },
        { client: 'Cliente D', sales: 800, profit: 150 },
        { client: 'Cliente E', sales: 1100, profit: 280 },
    ],
};

const chartConfig = {
  sales: { label: "Ventas (€)", color: "hsl(var(--chart-1))" },
  profit: { label: "Beneficio (€)", color: "hsl(var(--chart-2))" },
};

export default function SuperAdminDashboardPage() {
  return (
    <main className="p-4 md:p-8 space-y-6">
      <div className="flex justify-between items-center">
         <h2 className="text-3xl font-bold">Dashboard Global de la Plataforma</h2>
      </div>
      
       <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Clientes Activos</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{mockData.totalClients}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Usuarios Totales (Licencias)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{mockData.activeUsers}</div>
            </CardContent>
          </Card>
           <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Ingresos Mensuales Recurrentes (MRR)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(mockData.totalRevenue)}</div>
            </CardContent>
          </Card>
      </div>

       <Card>
            <CardHeader>
                <CardTitle>Rendimiento por Cliente</CardTitle>
                <CardDescription>Volumen de ventas y beneficio generado por cada cliente en el último mes.</CardDescription>
            </CardHeader>
            <CardContent>
                 <ChartContainer config={chartConfig} className="min-h-[300px] w-full">
                    <BarChart accessibilityLayer data={mockData.salesByClient}>
                        <CartesianGrid vertical={false} />
                        <XAxis
                            dataKey="client"
                            tickLine={false}
                            tickMargin={10}
                            axisLine={false}
                        />
                        <YAxis />
                        <ChartTooltip
                            cursor={false}
                            content={<ChartTooltipContent indicator="dashed" />}
                        />
                        <Legend />
                        <Bar dataKey="sales" fill="var(--color-sales)" radius={4} />
                        <Bar dataKey="profit" fill="var(--color-profit)" radius={4} />
                    </BarChart>
                </ChartContainer>
            </CardContent>
        </Card>
    </main>
  );
}
