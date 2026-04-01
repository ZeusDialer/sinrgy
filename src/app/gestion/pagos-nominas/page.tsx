
"use client";

import * as React from "react";
import { format } from "date-fns";
import { Calendar as CalendarIcon, CheckCircle, XCircle, Filter, TrendingUp, TrendingDown } from "lucide-react";
import type { DateRange } from "react-day-picker";

import { cn } from "@/lib/utils";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

export default function PagosNominasPage() {
  const [date, setDate] = React.useState<DateRange | undefined>({
    from: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
    to: new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0),
  });

  // Mock data for payroll and performance
  const payrollData = [
    { id: "1", commercial: "Juan Pérez", grossCommission: 2500, clawback: 300, fixedPay: 1200 },
    { id: "2", commercial: "Ana López", grossCommission: 3200, clawback: 150, fixedPay: 1200 },
    { id: "3", commercial: "Carlos García", grossCommission: 1800, clawback: 500, fixedPay: 1200 },
    { id: "4", commercial: "Lucía Martínez", grossCommission: 4500, clawback: 0, fixedPay: 1500 },
  ];

  const calculatePerformance = (data: typeof payrollData[0]) => {
      const netCommission = data.grossCommission - data.clawback;
      const totalToPay = netCommission + data.fixedPay;
      const profitability = netCommission - data.fixedPay;
      const status = profitability >= 0 ? "Ganancias" : "Pérdidas";
      return { netCommission, totalToPay, profitability, status };
  }

  return (
    <div className="flex flex-1 flex-col p-4 md:p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
            <h1 className="text-3xl font-bold">Pago de Nóminas y Rentabilidad</h1>
            <p className="text-muted-foreground">
                Calcula las nóminas y analiza la rentabilidad de cada comercial.
            </p>
        </div>
      </div>
      
      {/* Filters Section */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Filter className="h-5 w-5"/>
            <span>Filtros</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Período de Liquidación</label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    id="date"
                    variant={"outline"}
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !date && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {date?.from ? (
                      date.to ? (
                        <>
                          {format(date.from, "LLL dd, y")} -{" "}
                          {format(date.to, "LLL dd, y")}
                        </>
                      ) : (
                        format(date.from, "LLL dd, y")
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
            <div className="flex items-end">
              <Button className="w-full">Calcular Liquidación</Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
          <CardHeader>
          <CardTitle>Liquidación y Rendimiento de Agentes</CardTitle>
          <CardDescription>Análisis detallado de comisiones, clawbacks y rentabilidad por agente.</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Comercial</TableHead>
                        <TableHead className="text-right">Comisión Bruta (€)</TableHead>
                        <TableHead className="text-right text-destructive">Clawback (-) (€)</TableHead>
                        <TableHead className="text-right">Nómina / Fijo (+)(€)</TableHead>
                        <TableHead className="text-right font-bold">Total a Pagar (€)</TableHead>
                        <TableHead className="text-right font-bold">Rentabilidad (€)</TableHead>
                        <TableHead className="text-center">Estado</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {payrollData.map((data) => {
                        const { totalToPay, profitability, status } = calculatePerformance(data);
                        return (
                            <TableRow key={data.id}>
                                <TableCell className="font-medium">{data.commercial}</TableCell>
                                <TableCell className="text-right">{data.grossCommission.toFixed(2)}</TableCell>
                                <TableCell className="text-right text-destructive">{data.clawback.toFixed(2)}</TableCell>
                                <TableCell className="text-right">{data.fixedPay.toFixed(2)}</TableCell>
                                <TableCell className="text-right font-bold">{totalToPay.toFixed(2)}</TableCell>
                                <TableCell className={`text-right font-bold ${profitability >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                    {profitability.toFixed(2)}
                                </TableCell>
                                <TableCell className="text-center">
                                    <Badge variant={status === 'Ganancias' ? 'default' : 'destructive'} className={cn(status === 'Ganancias' && 'bg-green-600 hover:bg-green-700')}>
                                       {status === 'Ganancias' ? <TrendingUp className="mr-2 h-4 w-4" /> : <TrendingDown className="mr-2 h-4 w-4" />}
                                       {status}
                                    </Badge>
                                </TableCell>
                            </TableRow>
                        )
                    })}
                </TableBody>
            </Table>
          </CardContent>
      </Card>
    </div>
  );
}
