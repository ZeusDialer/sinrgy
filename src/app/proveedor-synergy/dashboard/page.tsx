"use client";

import * as React from "react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import type { DateRange } from "react-day-picker";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Calendar as CalendarIcon, Filter, TrendingUp, TrendingDown, Users, FileCheck } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { cn } from "@/lib/utils";
import { Label } from "@/components/ui/label";

// Mock Data
const mockSynergyClients = [
    { id: "synergy-1", name: "Synergy Call Center Principal" },
    { id: "synergy-2", name: "Synergy Colaborador B" },
];

const mockData = {
    totalContracts: 1250,
    contractsByStatus: {
        'Activo': 950,
        'Pendiente': 150,
        'Baja': 150
    },
    monthlyPerformance: [
        { month: 'Mar', contratos: 300, bajas: 25 },
        { month: 'Abr', contratos: 450, bajas: 40 },
        { month: 'May', contratos: 500, bajas: 55 },
    ]
};

const chartConfig = {
  contratos: { label: "Contratos", color: "hsl(var(--chart-1))" },
  bajas: { label: "Bajas (Clawback)", color: "hsl(var(--destructive))" },
};

export default function ProveedorSynergyDashboardPage() {
    const [date, setDate] = React.useState<DateRange | undefined>({
        from: new Date(2024, 2, 1),
        to: new Date(2024, 4, 31),
    });

  return (
    <main className="p-4 md:p-8 space-y-6">
      <div className="flex justify-between items-center">
         <h2 className="text-3xl font-bold">Dashboard de Super Admin</h2>
      </div>
      
       <Card id="filters-card">
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                    <Filter className="h-5 w-5"/>
                    Filtros de Rendimiento Global
                </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <Label htmlFor="synergy-client-select">Cliente</Label>
                    <Select defaultValue="todos">
                        <SelectTrigger id="synergy-client-select" className="mt-1">
                            <SelectValue placeholder="Seleccionar cliente..." />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="todos">Todos los Clientes</SelectItem>
                            {mockSynergyClients.map(client => (
                                <SelectItem key={client.id} value={client.id}>{client.name}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
                <div>
                    <Label>Rango de Fechas</Label>
                    <Popover>
                        <PopoverTrigger asChild>
                            <Button
                            id="date"
                            variant={"outline"}
                            className={cn(
                                "w-full justify-start text-left font-normal mt-1",
                                !date && "text-muted-foreground"
                            )}
                            >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {date?.from ? (
                                date.to ? (
                                <>
                                    {format(date.from, "LLL dd, y", { locale: es })} -{" "}
                                    {format(date.to, "LLL dd, y", { locale: es })}
                                </>
                                ) : (
                                format(date.from, "LLL dd, y", { locale: es })
                                )
                            ) : (
                                <span>Selecciona un rango</span>
                            )}
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                            <Calendar
                                initialFocus
                                mode="range"
                                defaultMonth={date?.from}
                                selected={date}
                                onSelect={setDate}
                                numberOfMonths={2}
                            />
                        </PopoverContent>
                    </Popover>
                </div>
            </CardContent>
        </Card>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center justify-between">
                    <span>Contratos Totales</span>
                    <FileCheck className="h-6 w-6 text-muted-foreground"/>
                </CardTitle>
                <CardDescription>Número total de contratos en la plataforma y estado general.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="text-5xl font-bold text-primary">{mockData.totalContracts}</div>
                 <div>
                    <Label htmlFor="status-select">Filtrar por Estado</Label>
                    <Select defaultValue="todos">
                        <SelectTrigger id="status-select" className="mt-1">
                        <SelectValue placeholder="Todos los estados" />
                        </SelectTrigger>
                        <SelectContent>
                        <SelectItem value="todos">Todos los Estados ({mockData.totalContracts})</SelectItem>
                        <SelectItem value="activo">Activo ({mockData.contractsByStatus.Activo})</SelectItem>
                        <SelectItem value="pendiente">Pendiente ({mockData.contractsByStatus.Pendiente})</SelectItem>
                        <SelectItem value="baja">Baja ({mockData.contractsByStatus.Baja})</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </CardContent>
        </Card>
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center justify-between">
                    <span>KPIs de Rendimiento Global</span>
                    <TrendingUp className="h-6 w-6 text-muted-foreground"/>
                </CardTitle>
                <CardDescription>Comparativa mensual de contratos vs. bajas (clawbacks) en toda la plataforma.</CardDescription>
            </CardHeader>
            <CardContent>
                 <ChartContainer config={chartConfig} className="min-h-[250px] w-full">
                    <BarChart accessibilityLayer data={mockData.monthlyPerformance}>
                        <CartesianGrid vertical={false} />
                        <XAxis
                            dataKey="month"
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
                        <Bar dataKey="contratos" fill="var(--color-contratos)" radius={4} />
                        <Bar dataKey="bajas" fill="var(--color-bajas)" radius={4} />
                    </BarChart>
                </ChartContainer>
            </CardContent>
        </Card>
      </div>

    </main>
  );
}
