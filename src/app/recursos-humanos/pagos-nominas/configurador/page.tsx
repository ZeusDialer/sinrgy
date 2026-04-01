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
import { Trash2, PlusCircle, Calculator, TrendingUp, TrendingDown, Settings, Percent, DollarSign, Target, CalendarDays, Map } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { Tour, TourStep } from "@/components/ui/tour";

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

const clawbackTierSchema = z.object({
  untilDays: z.preprocess((a) => parseInt(z.string().parse(a || '0'), 10), z.number().min(1)),
  penaltyPercentage: z.preprocess((a) => parseInt(z.string().parse(a || '0'), 10), z.number().min(0).max(100)),
});

const commissionRuleSchema = z.object({
  baseCommissionValue: z.preprocess((a) => parseFloat(z.string().parse(a || '0')), z.number()),
  baseCommissionType: z.enum(['percentage', 'fixed']),
  productModifiers: z.array(z.object({
    productName: z.string(),
    modifierValue: z.preprocess((a) => parseFloat(z.string().parse(a || '0')), z.number()),
  })),
  clawbackTiers: z.array(clawbackTierSchema).min(1, "Debe haber al menos un tramo de clawback."),
  targetBonus: z.object({
      salesTarget: z.preprocess((a) => parseFloat(z.string().parse(a || '0')), z.number()),
      bonusAmount: z.preprocess((a) => parseFloat(z.string().parse(a || '0')), z.number()),
  }),
});


const costDeductionSchema = z.object({
    name: z.string().min(1, "El nombre es requerido."),
    rate: z.preprocess((a) => parseFloat(z.string().parse(a || '0')), z.number().min(0)),
});

const payrollConfigSchema = z.object({
  country: z.string().min(1, "Debes seleccionar un país."),
  paymentModality: z.enum(['mensual', 'quincenal', 'semanal'], { required_error: "Debes seleccionar una modalidad."}),
  assignedCommercials: z.array(z.string()).min(1, "Debes asignar al menos un comercial."),
  baseSalary: z.preprocess((a) => parseFloat(z.string().parse(a || '0')), z.number()),
  commissionRules: commissionRuleSchema,
  companyCosts: z.array(costDeductionSchema),
  workerDeductions: z.array(costDeductionSchema),
});

type PayrollConfigValues = z.infer<typeof payrollConfigSchema>;

// Mock data for simulation
const mockSalesData = [
    { commercialName: 'Juan Pérez', totalSales: 3500, salesCount: 10, clawbacks: [{days: 25, commission: 100}, {days: 40, commission: 100}], products: [{name: 'Servicio Premium', count: 3}] },
    { commercialName: 'Ana López', totalSales: 6200, salesCount: 15, clawbacks: [{days: 95, commission: 200}], products: [] },
    { commercialName: 'Carlos García', totalSales: 1800, salesCount: 5, clawbacks: [{days: 10, commission: 50}, {days: 15, commission: 50}, {days: 20, commission: 50}], products: [] },
];

const tourSteps: TourStep[] = [
    {
        selector: '#config-title',
        title: 'Configurador de Nóminas',
        content: 'Este es el motor de cálculo de la empresa. Aquí defines todas las reglas de negocio que determinan cuánto se le paga a un comercial y cuánto le cuesta a la empresa.',
    },
    {
        selector: '#config-step-1',
        title: 'Paso 1: Asignación',
        content: 'Primero, elige a qué país y a qué comerciales se aplicará esta configuración. Puedes crear múltiples configuraciones para diferentes países o grupos de trabajo.',
    },
    {
        selector: '#config-step-2',
        title: 'Paso 2: Reglas Salariales',
        content: 'Define el salario base y, lo más importante, las reglas de comisión: si es un % o un fijo, las penalizaciones por bajas tempranas (clawback) y los bonus por alcanzar objetivos.',
    },
    {
        selector: '#config-step-3',
        title: 'Paso 3: Costes y Deducciones',
        content: 'Configura los impuestos y costes asociados a cada país. El sistema diferencia entre los costes que asume la empresa (ej. Seguridad Social de la empresa) y las deducciones que se aplican al trabajador (ej. IRPF).',
    },
    {
        selector: '#config-step-4',
        title: 'Paso 4: Simulación',
        content: 'Una vez definidas las reglas, usa el simulador para ver cómo afectan a la rentabilidad. El sistema usará datos reales de ventas para calcular la nómina y la rentabilidad neta de cada comercial asignado.',
    },
    {
        selector: '#save-config-btn',
        title: 'Guardar Configuración',
        content: 'Cuando estés satisfecho con las reglas, guarda la configuración. Se aplicará la próxima vez que calcules una liquidación.',
    },
];

export default function PayrollConfigurator() {
    const { toast } = useToast();
    const [simulationResult, setSimulationResult] = React.useState<any[] | null>(null);
    const [isTourOpen, setIsTourOpen] = React.useState(false);

    React.useEffect(() => {
        const shouldStart = sessionStorage.getItem('startConfigTour');
        if (shouldStart === 'true') {
            setIsTourOpen(true);
            sessionStorage.removeItem('startConfigTour');
        }
    }, []);

    const form = useForm<PayrollConfigValues>({
        resolver: zodResolver(payrollConfigSchema),
        defaultValues: {
            country: "España",
            paymentModality: "mensual",
            assignedCommercials: [],
            baseSalary: 1200,
            commissionRules: {
              baseCommissionType: 'percentage',
              baseCommissionValue: 10,
              productModifiers: [],
              clawbackTiers: [{ untilDays: 60, penaltyPercentage: 100 }, { untilDays: 90, penaltyPercentage: 50 }],
              targetBonus: { salesTarget: 5000, bonusAmount: 250 },
            },
            companyCosts: countryPayrollData["España"].companyCosts,
            workerDeductions: countryPayrollData["España"].workerDeductions,
        },
    });

    const { fields: costFields, append: appendCost, remove: removeCost } = useFieldArray({ control: form.control, name: "companyCosts" });
    const { fields: deductionFields, append: appendDeduction, remove: removeDeduction } = useFieldArray({ control: form.control, name: "workerDeductions" });
    const { fields: clawbackFields, append: appendClawback, remove: removeClawback } = useFieldArray({ control: form.control, name: "commissionRules.clawbackTiers" });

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
                const { baseSalary, commissionRules, companyCosts, workerDeductions } = data;
                
                let commission = 0;
                if (commissionRules.baseCommissionType === 'fixed') {
                    commission = sale.salesCount * commissionRules.baseCommissionValue;
                } else {
                    commission = sale.totalSales * (commissionRules.baseCommissionValue / 100);
                }

                const modifier = commissionRules.productModifiers[0];
                if (modifier) {
                    const productSoldCount = sale.products.find(p => p.name === modifier.productName)?.count || 0;
                    commission += productSoldCount * modifier.modifierValue;
                }
                
                const clawbackDeduction = sale.clawbacks.reduce((acc, clawback) => {
                    const sortedTiers = [...commissionRules.clawbackTiers].sort((a,b) => a.untilDays - b.untilDays);
                    const applicableTier = sortedTiers.find(tier => clawback.days <= tier.untilDays);
                    const penaltyPercentage = applicableTier ? applicableTier.penaltyPercentage : 0;
                    return acc + (clawback.commission * (penaltyPercentage / 100));
                }, 0);
                
                commission -= clawbackDeduction;

                if (sale.totalSales >= commissionRules.targetBonus.salesTarget) {
                    commission += commissionRules.targetBonus.bonusAmount;
                }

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
    <>
    <div className="flex-1 space-y-6 p-4 md:p-8">
      <div className="flex items-center justify-between">
        <div id="config-title">
            <h1 className="text-3xl font-bold">Configurador de Nóminas y Rentabilidad</h1>
            <p className="text-muted-foreground">Define los parámetros de cálculo de nóminas, comisiones y costes por país y asígnalos a los comerciales.</p>
        </div>
         <div className="flex items-center gap-2">
            <Button variant="outline" onClick={() => setIsTourOpen(true)}>
                <Map className="mr-2 h-4 w-4"/> Hacer un Tour
            </Button>
            <Button onClick={form.handleSubmit(onSaveConfig)} id="save-config-btn">
                <Settings className="mr-2 h-4 w-4"/>
                Guardar Configuración
            </Button>
         </div>
      </div>

        <Form {...form}>
            <form className="space-y-6">
                 <Card id="config-step-1">
                    <CardHeader>
                        <CardTitle>1. Asignación de la Configuración</CardTitle>
                    </CardHeader>
                    <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
                       <FormField control={form.control} name="country" render={({ field }) => (
                            <FormItem><FormLabel>País de Operación</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl><SelectTrigger><SelectValue/></SelectTrigger></FormControl>
                                <SelectContent>{Object.keys(countryPayrollData).map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                            </Select><FormMessage/>
                            </FormItem>
                        )}/>
                        <FormField control={form.control} name="paymentModality" render={({ field }) => (
                            <FormItem><FormLabel>Modalidad de Pago</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl><SelectTrigger><SelectValue/></SelectTrigger></FormControl>
                                <SelectContent>
                                    <SelectItem value="mensual">Mensual</SelectItem>
                                    <SelectItem value="quincenal">Quincenal</SelectItem>
                                    <SelectItem value="semanal">Semanal</SelectItem>
                                </SelectContent>
                            </Select><FormMessage/>
                            </FormItem>
                        )}/>
                        <FormField
                            control={form.control}
                            name="assignedCommercials"
                            render={({ field }) => (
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
                            )}
                        />
                    </CardContent>
                </Card>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <Card id="config-step-2">
                        <CardHeader><CardTitle>2. Parámetros Salariales y de Comisión</CardTitle></CardHeader>
                        <CardContent className="space-y-4">
                             <FormField control={form.control} name="baseSalary" render={({ field }) => (
                                <FormItem><FormLabel className="flex items-center gap-2"><DollarSign className="h-4 w-4 text-muted-foreground"/>Salario Base Mensual (€)</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage/></FormItem>
                            )}/>
                            <Card>
                              <CardContent className="pt-6 space-y-4">
                                <h4 className="text-sm font-semibold">Reglas de Cálculo de Comisión</h4>
                                <div className="grid grid-cols-[1fr,auto] gap-2">
                                   <FormField control={form.control} name="commissionRules.baseCommissionValue" render={({ field }) => ( <FormItem><FormLabel>Comisión Base por Venta</FormLabel><FormControl><Input type="number" {...field} /></FormControl></FormItem> )}/>
                                   <FormField control={form.control} name="commissionRules.baseCommissionType" render={({ field }) => ( <FormItem><FormLabel>Tipo</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl><SelectContent><SelectItem value="percentage"><Percent className="h-4 w-4 inline-block mr-1"/>Porcentaje</SelectItem><SelectItem value="fixed"><DollarSign className="h-4 w-4 inline-block mr-1"/>Fijo</SelectItem></SelectContent></Select></FormItem> )}/>
                                </div>
                               
                                <div>
                                    <FormLabel className="text-xs font-semibold">Tramos de Penalización por Clawback</FormLabel>
                                    <div className="space-y-2 mt-1">
                                        {clawbackFields.map((field, index) => (
                                            <div key={field.id} className="flex gap-2 items-end">
                                                <FormField control={form.control} name={`commissionRules.clawbackTiers.${index}.untilDays`} render={({ field }) => <FormItem className="flex-1"><FormLabel>Hasta (días)</FormLabel><FormControl><Input type="number" {...field}/></FormControl></FormItem>}/>
                                                <FormField control={form.control} name={`commissionRules.clawbackTiers.${index}.penaltyPercentage`} render={({ field }) => <FormItem className="flex-1"><FormLabel>Penalización (%)</FormLabel><FormControl><Input type="number" {...field}/></FormControl></FormItem>}/>
                                                <Button type="button" variant="ghost" size="icon" onClick={() => removeClawback(index)}><Trash2 className="h-4 w-4"/></Button>
                                            </div>
                                        ))}
                                    </div>
                                    <Button type="button" size="sm" variant="outline" className="mt-2" onClick={() => appendClawback({untilDays: 0, penaltyPercentage: 0})}><PlusCircle className="mr-2 h-4 w-4"/>Añadir Tramo</Button>
                                </div>
                                
                                <div className="grid grid-cols-2 gap-2">
                                  <FormField control={form.control} name="commissionRules.targetBonus.salesTarget" render={({ field }) => ( <FormItem><FormLabel className="flex items-center gap-2"><Target className="h-4 w-4 text-muted-foreground"/>Objetivo de Ventas (€)</FormLabel><FormControl><Input type="number" {...field} /></FormControl></FormItem> )}/>
                                  <FormField control={form.control} name="commissionRules.targetBonus.bonusAmount" render={({ field }) => ( <FormItem><FormLabel>Bonus por Objetivo (€)</FormLabel><FormControl><Input type="number" {...field} /></FormControl></FormItem> )}/>
                                </div>
                               
                              </CardContent>
                            </Card>
                        </CardContent>
                    </Card>
                    <Card id="config-step-3">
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
        
        <Card id="config-step-4">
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
    <Tour steps={tourSteps} isOpen={isTourOpen} onOpenChange={setIsTourOpen} />
    </>
  );
}
