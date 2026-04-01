
"use client";

import * as React from 'react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import type { DateRange } from "react-day-picker";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DollarSign, TrendingUp, TrendingDown, Landmark, Percent, FileText, Library, Scale, PlusCircle, BookUser, Filter, Calendar as CalendarIcon, Building } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis, Cell } from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { cn } from '@/lib/utils';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { Label } from '@/components/ui/label';


const revenueExpenseChartData = [
  { month: 'Ene', revenue: 4000, expenses: 2400 },
  { month: 'Feb', revenue: 3000, expenses: 1398 },
  { month: 'Mar', revenue: 9800, expenses: 2000 },
  { month: 'Abr', revenue: 3908, expenses: 2780 },
  { month: 'May', revenue: 4800, expenses: 1890 },
  { month: 'Jun', revenue: 3800, expenses: 2390 },
];

const expenseBreakdownData = [
  { name: 'Nóminas', value: 4500, fill: "var(--color-nominas)" },
  { name: 'Proveedores', value: 2500, fill: "var(--color-proveedores)" },
  { name: 'Marketing', value: 1500, fill: "var(--color-marketing)" },
  { name: 'Suministros', value: 800, fill: "var(--color-suministros)" },
  { name: 'Otros', value: 500, fill: "var(--color-otros)" },
];

const expenseChartConfig = {
  value: { label: 'Valor (€)' },
  nominas: { label: 'Nóminas', color: 'hsl(var(--chart-1))' },
  proveedores: { label: 'Proveedores', color: 'hsl(var(--chart-2))' },
  marketing: { label: 'Marketing', color: 'hsl(var(--chart-3))' },
  suministros: { label: 'Suministros', color: 'hsl(var(--chart-4))' },
  otros: { label: 'Otros', color: 'hsl(var(--chart-5))' },
};


const journalData = [
    { date: '2024-08-01', account: 'Ventas', description: 'Ingresos por ventas de Julio', debit: '', credit: 15000.00 },
    { date: '2024-08-01', account: 'Banco c/c', description: 'Ingresos por ventas de Julio', debit: 15000.00, credit: '' },
    { date: '2024-08-05', account: 'Gastos de personal', description: 'Pago de nóminas Julio', debit: 4500.00, credit: '' },
    { date: '2024-08-05', account: 'Banco c/c', description: 'Pago de nóminas Julio', debit: '', credit: 4500.00 },
    { date: '2024-08-10', account: 'Proveedores', description: 'Factura #1024 Marketing Digital', debit: 1500.00, credit: '' },
    { date: '2024-08-10', account: 'Banco c/c', description: 'Pago Factura #1024', debit: '', credit: 1500.00 },
];

const ledgerData = [
    { account: 'Banco c/c', totalDebit: 15000.00, totalCredit: 6000.00 },
    { account: 'Ventas', totalDebit: 0, totalCredit: 15000.00 },
    { account: 'Gastos de personal', totalDebit: 4500.00, totalCredit: 0 },
    { account: 'Proveedores', totalDebit: 1500.00, totalCredit: 0 },
    { account: 'Capital Social', totalDebit: 0, totalCredit: 3000.00 },
];

const mockBillingEntities = [
    { id: 'be-1', name: 'Synergy Business Global S.L. (España)' },
    { id: 'be-2', name: 'Synergy Tech USA LLC (EE.UU.)' },
    { id: 'be-3', name: 'Synergy Latam SAS (Colombia)' },
];


export default function SuperAdminContabilidadPage() {
  const [date, setDate] = React.useState<DateRange | undefined>({ from: new Date(2024, 0, 1), to: new Date() });
  const [selectedEntity, setSelectedEntity] = React.useState('all');

  return (
    <div className="flex flex-1 flex-col p-4 md:p-8 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Panel de Contabilidad Global</h1>
        <p className="text-muted-foreground">Tu centro de control para la salud financiera de la empresa a nivel multi-país.</p>
      </div>

       <Card>
        <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg"><Filter className="h-5 w-5"/>Filtros de Contabilidad</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
                <Label htmlFor="entity-select">Entidad de Facturación</Label>
                <Select value={selectedEntity} onValueChange={setSelectedEntity}>
                    <SelectTrigger id="entity-select">
                        <SelectValue placeholder="Seleccionar entidad..." />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">Todas las Entidades (Consolidado)</SelectItem>
                        {mockBillingEntities.map(entity => (
                            <SelectItem key={entity.id} value={entity.id}>{entity.name}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>
            <div>
                <Label>Período Contable</Label>
                <Popover>
                    <PopoverTrigger asChild>
                    <Button
                        id="date"
                        variant={"outline"}
                        className={cn("w-full justify-start text-left font-normal mt-1", !date && "text-muted-foreground")}
                    >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {date?.from ? (date.to ? (<>{format(date.from, "LLL dd, y", { locale: es })} - {format(date.to, "LLL dd, y", { locale: es })}</>) : format(date.from, "LLL dd, y")) : <span>Selecciona un rango</span>}
                    </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                        <Calendar initialFocus mode="range" defaultMonth={date?.from} selected={date} onSelect={setDate} numberOfMonths={2} locale={es} />
                    </PopoverContent>
                </Popover>
            </div>
        </CardContent>
       </Card>

      {/* KPIs */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Beneficio (EBITDA)</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">€12,231.89</div>
            <p className="text-xs text-muted-foreground">+20.1% desde el mes pasado</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Ingresos Totales (Mes)</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">+€23,150.00</div>
            <p className="text-xs text-muted-foreground">Facturación total antes de gastos</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Gastos Totales (Mes)</CardTitle>
            <TrendingDown className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">-€10,918.11</div>
            <p className="text-xs text-muted-foreground">Nóminas, proveedores y otros costes</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Beneficio Neto (Mes)</CardTitle>
            <Percent className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">€9,385.52</div>
            <p className="text-xs text-muted-foreground">Tras impuestos y amortizaciones</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Ingresos vs. Gastos</CardTitle>
            <CardDescription>Evolución mensual de la facturación frente a los costes operativos.</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={revenueExpenseChartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="revenue" fill="hsl(var(--primary))" name="Ingresos" />
                <Bar dataKey="expenses" fill="hsl(var(--destructive))" name="Gastos" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Desglose de Gastos</CardTitle>
             <CardDescription>Distribución de los gastos totales del período actual.</CardDescription>
          </CardHeader>
          <CardContent className="flex items-center justify-center">
            <ChartContainer config={expenseChartConfig} className="min-h-[300px] w-full max-w-sm">
              <PieChart>
                <ChartTooltip content={<ChartTooltipContent nameKey="name" />} />
                <Pie data={expenseBreakdownData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`} />
              </PieChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>

       {/* Journal and Ledger */}
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
                <div>
                    <CardTitle className="flex items-center gap-2"><FileText /> Libro Diario</CardTitle>
                    <CardDescription>Registro de todas las transacciones (Debe y Haber) para la entidad seleccionada.</CardDescription>
                </div>
                <Button><PlusCircle className="mr-2 h-4 w-4"/> Añadir Asiento</Button>
            </div>
          </CardHeader>
          <CardContent>
             <Table>
             <TableHeader>
                 <TableRow className="bg-gradient-to-r from-primary to-chart-1 text-white">
                 <TableHead className="text-white rounded-tl-lg">Fecha</TableHead>
                 <TableHead className="text-white">Cuenta</TableHead>
                 <TableHead className="text-white">Descripción</TableHead>
                 <TableHead className="text-right text-white">Debe (€)</TableHead>
                 <TableHead className="text-right text-white rounded-tr-lg">Haber (€)</TableHead>
                 </TableRow>
             </TableHeader>
             <TableBody>
                 {journalData.map((entry, index) => (
                 <TableRow key={index}>
                     <TableCell>{entry.date}</TableCell>
                     <TableCell className="font-medium">{entry.account}</TableCell>
                     <TableCell className="text-muted-foreground">{entry.description}</TableCell>
                     <TableCell className="text-right font-mono text-green-600">{entry.debit ? Number(entry.debit).toFixed(2) : ''}</TableCell>
                     <TableCell className="text-right font-mono text-red-600">{entry.credit ? Number(entry.credit).toFixed(2) : ''}</TableCell>
                 </TableRow>
                 ))}
             </TableBody>
             </Table>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><BookUser /> Libro Mayor Contable</CardTitle>
            <CardDescription>Saldos de cada cuenta contable para la entidad seleccionada.</CardDescription>
          </CardHeader>
          <CardContent>
             <Table>
                 <TableHeader>
                     <TableRow className="bg-gradient-to-r from-primary to-chart-1 text-white">
                         <TableHead className="text-white rounded-tl-lg">Cuenta Contable</TableHead>
                         <TableHead className="text-right text-white">Total Debe (€)</TableHead>
                         <TableHead className="text-right text-white">Total Haber (€)</TableHead>
                         <TableHead className="text-right text-white rounded-tr-lg">Saldo (€)</TableHead>
                     </TableRow>
                 </TableHeader>
                 <TableBody>
                     {ledgerData.map((account) => {
                         const balance = account.totalDebit - account.totalCredit;
                         const balanceType = balance >= 0 ? "Deudor" : "Acreedor";
                         return (
                             <TableRow key={account.account}>
                                 <TableCell className="font-medium">{account.account}</TableCell>
                                 <TableCell className="text-right font-mono text-green-600">{account.totalDebit.toFixed(2)}</TableCell>
                                 <TableCell className="text-right font-mono text-red-600">{account.totalCredit.toFixed(2)}</TableCell>
                                 <TableCell className={cn("text-right font-bold", balance < 0 ? "text-red-500" : "text-gray-800 dark:text-gray-200")}>
                                     {Math.abs(balance).toFixed(2)} ({balanceType})
                                 </TableCell>
                             </TableRow>
                         );
                     })}
                 </TableBody>
             </Table>
          </CardContent>
        </Card>
      </div>

       {/* Balances and other reports */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2"><Scale /> Balance de Situación</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="space-y-4">
                    <div>
                        <h4 className="font-semibold text-lg mb-2">Activos</h4>
                        <div className="flex justify-between"><span>Banco c/c</span> <span className="font-mono">€9,000.00</span></div>
                        <div className="flex justify-between"><span>Clientes</span> <span className="font-mono">€2,500.00</span></div>
                        <div className="flex justify-between border-t mt-1 pt-1 font-bold"><span>Total Activo</span> <span className="font-mono">€11,500.00</span></div>
                    </div>
                     <div>
                        <h4 className="font-semibold text-lg mb-2">Pasivos y Patrimonio Neto</h4>
                        <div className="flex justify-between"><span>Proveedores</span> <span className="font-mono">€1,500.00</span></div>
                         <div className="flex justify-between"><span>Capital Social</span> <span className="font-mono">€3,000.00</span></div>
                         <div className="flex justify-between"><span>Resultado del Ejercicio</span> <span className="font-mono">€7,000.00</span></div>
                        <div className="flex justify-between border-t mt-1 pt-1 font-bold"><span>Total Pasivo + PN</span> <span className="font-mono">€11,500.00</span></div>
                    </div>
                </div>
            </CardContent>
        </Card>
        
        <div className="space-y-6">
            <Card>
                <CardHeader>
                     <CardTitle className="flex items-center gap-2"><Landmark /> Liquidación Tributaria</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                    <div className="flex justify-between"><span>IVA a Pagar (Q3)</span> <span className="font-mono">€2,540.21</span></div>
                    <div className="flex justify-between"><span>Retenciones IRPF (Q3)</span> <span className="font-mono">€1,850.50</span></div>
                    <Button className="w-full mt-2">Exportar Modelos</Button>
                </CardContent>
            </Card>
            <Card>
                <CardHeader>
                     <CardTitle className="flex items-center gap-2"><Library /> Conciliación Bancaria</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-sm text-muted-foreground mb-3">Sube tus extractos bancarios para conciliarlos con tus asientos.</p>
                    <Button variant="outline" className="w-full">Cargar Extracto (.csv, .xlsx)</Button>
                </CardContent>
            </Card>
        </div>

      </div>
    </div>
  );
}

