
"use client";

import * as React from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MultiSelectFilter } from "@/components/ui/multi-select-filter";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Trash2, PlusCircle, Calculator, TrendingUp, TrendingDown, Settings } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

// Mock data
const commercialOptions = [
    { value: "Juan Pérez", label: "Juan Pérez" },
    { value: "Ana López", label: "Ana López" },
    { value: "Carlos García", label: "Carlos García" },
    { value: "Lucía Martínez", label: "Lucía Martínez" },
    { value: "Miguel Torres", label: "Miguel Torres" },
    { value: "Sofía Rojas", label: "Sofía Rojas" },
];

const countryPayrollData: Record<string, any> = {
    "España": { companyCosts: [{ name: "S.S. Empresa", rate: 32 }], workerDeductions: [{ name: "IRPF", rate: 15 }, { name: "S.S. Trabajador", rate: 6.4 }] },
    "Portugal": { companyCosts: [{ name: "Segurança Social", rate: 23.75 }], workerDeductions: [{ name: "IRS", rate: 21 }, { name: "Segurança Social", rate: 11 }] },
    "Italia": { companyCosts: [{ name: "INPS (Ditta)", rate: 28 }], workerDeductions: [{ name: "IRPEF", rate: 23 }, { name: "INPS (Lavoratore)", rate: 9.19 }] },
    "México": { companyCosts: [{ name: "IMSS (Patrón)", rate: 25 }], workerDeductions: [{ name: "ISR", rate: 10 }, { name: "IMSS (Trabajador)", rate: 2.5 }] },
    "Colombia": { companyCosts: [{ name: "Seguridad Social", rate: 8.5 }, { name: "Parafiscales", rate: 9 }], workerDeductions: [{ name: "Salud", rate: 4 }, { name: "Pensión", rate: 4 }] },
    "Perú": { companyCosts: [{ name: "EsSalud", rate: 9 }], workerDeductions: [{ name: "Impuesto a la Renta", rate: 8 }, { name: "AFP/ONP", rate: 13 }] },
    "Argentina": { companyCosts: [{ name: "Aportes Patronales", rate: 24 }], workerDeductions: [{ name: "Jubilación", rate: 11 }, { name: "Obra Social", rate: 3 }, { name: "Ley 19.032", rate: 3 }] },
    "Chile": { companyCosts: [{ name: "Seguro de Cesantía", rate: 2.4 }], workerDeductions: [{ name: "AFP", rate: 10 }, { name: "Salud (FONASA/ISAPRE)", rate: 7 }] },
    "Otro": { companyCosts: [{ name: "Coste Empresa", rate: 20 }], workerDeductions: [{ name: "Impuestos", rate: 15 }, { name: "Seguridad Social", rate: 5 }] },
};


const commissionTierSchema = z.object({
  from: z.preprocess((a) => parseFloat(z.string().parse(a || '0')), z.number()),
  to: z.preprocess((a) => parseFloat(z.string().parse(a || '0')), z.number()),
  percentage: z.preprocess((a) => parseFloat(z.string().parse(a || '0')), z.number().min(0).max(100)),
});

const costDeductionSchema = z.object({
    name: z.string().min(1, "El nombre es requerido."),
    rate: z.preprocess((a) => parseFloat(z.string().parse(a || '0')), z.number().min(0)),
});

const payrollConfigSchema = z.object({
  country: z.string().min(1, "Debes seleccionar un país."),
  assignedCommercials: z.array(z.string()).min(1, "Debes asignar al menos un comercial."),
  baseSalary: z.preprocess((a) => parseFloat(z.string().parse(a || '0')), z.number()),
  commissionTiers: z.array(commissionTierSchema).min(1, "Debe haber al menos un tramo de comisión."),
  companyCosts: z.array(costDeductionSchema),
  workerDeductions: z.array(costDeductionSchema),
});

type PayrollConfigValues = z.infer<typeof payrollConfigSchema>;

// Mock data for simulation
const mockSalesData = [
    { commercialName: 'Juan Pérez', totalSales: 3500 },
    { commercialName: 'Ana López', totalSales: 6200 },
    { commercialName: 'Carlos García', totalSales: 1800 },
    { commercialName: 'Lucía Martínez', totalSales: 5100 },
    { commercialName: 'Miguel Torres', totalSales: 4200 },
    { commercialName: 'Sofía Rojas', totalSales: 7500 },
];

export default function PayrollConfigurator() {
    const { toast } = useToast();
    const [simulationResult, setSimulationResult] = React.useState<any[] | null>(null);

    const form = useForm<PayrollConfigValues>({
        resolver: zodResolver(payrollConfigSchema),
        defaultValues: {
            country: "España",
            assignedCommercials: [],
            baseSalary: 1200,
            commissionTiers: [
                { from: 0, to: 2000, percentage: 8 },
                { from: 2001, to: 5000, percentage: 10 },
                { from: 5001, to: 99999, percentage: 12 },
            ],
            companyCosts: countryPayrollData["España"].companyCosts,
            workerDeductions: countryPayrollData["España"].workerDeductions,
        },
    });

    const { fields: commissionFields, append: appendCommission, remove: removeCommission } = useFieldArray({ control: form.control, name: "commissionTiers" });
    const { fields: costFields, append: appendCost, remove: removeCost } = useFieldArray({ control: form.control, name: "companyCosts" });
    const { fields: deductionFields, append: appendDeduction, remove: removeDeduction } = useFieldArray({ control: form.control, name: "workerDeductions" });

    const watchedCountry = form.watch("country");

    React.useEffect(() => {
        if (countryPayrollData[watchedCountry]) {
            form.setValue("companyCosts", countryPayrollData[watchedCountry].companyCosts);
            form.setValue("workerDeductions", countryPayrollData[watchedCountry].workerDeductions);
        } else {
             form.setValue("companyCosts", []);
             form.setValue("workerDeductions", []);
        }
    }, [watchedCountry, form]);

    const onSaveConfig = (data: PayrollConfigValues) => {
        console.log("Saving config:", data);
        toast({
            title: "Configuración Guardada",
            description: `La configuración de ${data.country} se ha guardado para ${data.assignedCommercials.length} comercial(es).`,
        });
    };
    
    const onSimulate = (data: PayrollConfigValues) => {
        const results = mockSalesData
            .filter(sale => data.assignedCommercials.includes(sale.commercialName))
            .map(sale => {
                const { baseSalary, commissionTiers, companyCosts, workerDeductions } = data;
                const tier = commissionTiers.find(t => sale.totalSales >= t.from && sale.totalSales <= t.to);
                const commission = tier ? sale.totalSales * (tier.percentage / 100) : 0;
                
                const grossPay = baseSalary + commission;
                
                const totalDeductions = workerDeductions.reduce((acc, d) => acc + (grossPay * (d.rate / 100)), 0);
                const netPay = grossPay - totalDeductions;
                
                const totalCompanyCost = companyCosts.reduce((acc, c) => acc + (grossPay * (c.rate / 100)), 0) + grossPay;
                
                const netProfitability = sale.totalSales - totalCompanyCost;

                return {
                    name: sale.commercialName,
                    netPay: netPay.toFixed(2),
                    commission: commission.toFixed(2),
                    netProfitability: netProfitability.toFixed(2),
                    status: netProfitability >= 0 ? "Ganancias" : "Pérdidas"
                };
            });
        setSimulationResult(results);
    }

  return (
    <div className="flex-1 space-y-6 p-4 md:p-8">
      <div className="flex items-center justify-between">
        <div>
            <h1 className="text-3xl font-bold">Configurador de Nóminas y Rentabilidad</h1>
            <p className="text-muted-foreground">Define los parámetros de cálculo de nóminas, comisiones y costes por país y asígnalos a los comerciales.</p>
        </div>
        <Button onClick={form.handleSubmit(onSaveConfig)}>
            <Settings className="mr-2 h-4 w-4"/>
            Guardar Configuración
        </Button>
      </div>

        <Form {...form}>
            <form className="space-y-6">
                 <Card>
                    <CardHeader>
                        <CardTitle>1. Asignación de la Configuración</CardTitle>
                    </CardHeader>
                    <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                       <FormField control={form.control} name="country" render={({ field }) => (
                            <FormItem><FormLabel>País de Operación</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl><SelectTrigger><SelectValue/></SelectTrigger></FormControl>
                                <SelectContent>{Object.keys(countryPayrollData).map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                            </Select><FormMessage/>
                            </FormItem>
                        )}/>
                        <FormField control={form.control} name="assignedCommercials" render={({ field }) => (
                            <FormItem>
                                <FormLabel>Asignar a Comerciales</FormLabel>
                                <MultiSelectFilter
                                    options={commercialOptions}
                                    selected={field.value}
                                    onChange={field.onChange}
                                    placeholder="Selecciona comerciales..."
                                />
                                <FormMessage />
                            </FormItem>
                        )}/>
                    </CardContent>
                </Card>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <Card>
                        <CardHeader><CardTitle>2. Parámetros Salariales</CardTitle></CardHeader>
                        <CardContent className="space-y-4">
                            <FormField control={form.control} name="baseSalary" render={({ field }) => (
                                <FormItem><FormLabel>Salario Base Mensual (€)</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage/></FormItem>
                            )}/>
                             <div>
                                <FormLabel>Tramos de Comisión por Ventas</FormLabel>
                                <div className="space-y-2 mt-2">
                                {commissionFields.map((field, index) => (
                                    <div key={field.id} className="flex gap-2 items-end">
                                        <FormField control={form.control} name={`commissionTiers.${index}.from`} render={({ field }) => <FormItem><FormLabel>Desde (€)</FormLabel><FormControl><Input type="number" {...field}/></FormControl></FormItem>}/>
                                        <FormField control={form.control} name={`commissionTiers.${index}.to`} render={({ field }) => <FormItem><FormLabel>Hasta (€)</FormLabel><FormControl><Input type="number" {...field}/></FormControl></FormItem>}/>
                                        <FormField control={form.control} name={`commissionTiers.${index}.percentage`} render={({ field }) => <FormItem><FormLabel>%</FormLabel><FormControl><Input type="number" {...field}/></FormControl></FormItem>}/>
                                        <Button type="button" variant="ghost" size="icon" onClick={() => removeCommission(index)}><Trash2 className="h-4 w-4"/></Button>
                                    </div>
                                ))}
                                <Button type="button" size="sm" variant="outline" onClick={() => appendCommission({from: 0, to: 0, percentage: 0})}><PlusCircle className="mr-2 h-4 w-4"/>Añadir Tramo</Button>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader><CardTitle>3. Costes y Deducciones de {watchedCountry}</CardTitle></CardHeader>
                        <CardContent className="space-y-6">
                             <div>
                                <FormLabel className="font-bold">Costes de Empresa (% sobre Salario Bruto)</FormLabel>
                                <div className="space-y-2 mt-2">
                                {costFields.map((field, index) => (
                                    <div key={field.id} className="flex gap-2 items-end">
                                        <FormField control={form.control} name={`companyCosts.${index}.name`} render={({ field }) => <FormItem className="flex-1"><FormLabel>Concepto</FormLabel><FormControl><Input {...field}/></FormControl></FormItem>}/>
                                        <FormField control={form.control} name={`companyCosts.${index}.rate`} render={({ field }) => <FormItem><FormLabel>Tasa (%)</FormLabel><FormControl><Input type="number" {...field}/></FormControl></FormItem>}/>
                                        <Button type="button" variant="ghost" size="icon" onClick={() => removeCost(index)}><Trash2 className="h-4 w-4"/></Button>
                                    </div>
                                ))}
                                <Button type="button" size="sm" variant="outline" onClick={() => appendCost({name: "", rate: 0})}><PlusCircle className="mr-2 h-4 w-4"/>Añadir Coste</Button>
                                </div>
                            </div>
                            <div>
                                <FormLabel className="font-bold">Deducciones del Trabajador (% sobre Salario Bruto)</FormLabel>
                                <div className="space-y-2 mt-2">
                                {deductionFields.map((field, index) => (
                                    <div key={field.id} className="flex gap-2 items-end">
                                        <FormField control={form.control} name={`workerDeductions.${index}.name`} render={({ field }) => <FormItem className="flex-1"><FormLabel>Concepto</FormLabel><FormControl><Input {...field}/></FormControl></FormItem>}/>
                                        <FormField control={form.control} name={`workerDeductions.${index}.rate`} render={({ field }) => <FormItem><FormLabel>Tasa (%)</FormLabel><FormControl><Input type="number" {...field}/></FormControl></FormItem>}/>
                                        <Button type="button" variant="ghost" size="icon" onClick={() => removeDeduction(index)}><Trash2 className="h-4 w-4"/></Button>
                                    </div>
                                ))}
                                <Button type="button" size="sm" variant="outline" onClick={() => appendDeduction({name: "", rate: 0})}><PlusCircle className="mr-2 h-4 w-4"/>Añadir Deducción</Button>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </form>
        </Form>
        
        <Card>
            <CardHeader>
                <CardTitle>4. Simulación de Rentabilidad</CardTitle>
                <CardDescription>Ejecuta una simulación con la configuración actual para ver la rentabilidad neta de los comerciales asignados.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <Button onClick={form.handleSubmit(onSimulate)}><Calculator className="mr-2 h-4 w-4"/>Simular Nóminas para Comerciales Asignados</Button>
                
                {simulationResult && (
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Comercial</TableHead>
                                <TableHead className="text-right">Comisión Generada (€)</TableHead>
                                <TableHead className="text-right">Salario Neto a Percibir (€)</TableHead>
                                <TableHead className="text-right font-bold text-primary">Rentabilidad Neta para la Empresa (€)</TableHead>
                                <TableHead className="text-center">Estado</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                             {simulationResult.length > 0 ? simulationResult.map(res => (
                                <TableRow key={res.name}>
                                    <TableCell className="font-medium">{res.name}</TableCell>
                                    <TableCell className="text-right">{res.commission}</TableCell>
                                    <TableCell className="text-right">{res.netPay}</TableCell>
                                    <TableCell className={`text-right font-bold ${res.status === 'Ganancias' ? 'text-primary' : 'text-red-600'}`}>{res.netProfitability}</TableCell>
                                    <TableCell className="text-center">
                                         <Badge variant={res.status === 'Ganancias' ? 'default' : 'destructive'} className={cn(res.status === 'Ganancias' && 'bg-green-600 hover:bg-green-700')}>
                                           {res.status === 'Ganancias' ? <TrendingUp className="mr-2 h-4 w-4" /> : <TrendingDown className="mr-2 h-4 w-4" />}
                                           {res.status}
                                        </Badge>
                                    </TableCell>
                                </TableRow>
                            )) : (
                                <TableRow>
                                    <TableCell colSpan={5} className="h-24 text-center">
                                        No hay comerciales asignados para esta simulación.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                )}
            </CardContent>
        </Card>
    </div>
  );
}
