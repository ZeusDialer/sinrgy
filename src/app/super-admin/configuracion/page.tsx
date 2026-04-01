
"use client";

import * as React from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { DollarSign, Settings, Calendar, Ticket, Phone, BrainCircuit, PlusCircle, Trash2, Globe, Building } from "lucide-react";
import { Label } from "@/components/ui/label";

const licensePriceSchema = z.object({
  planName: z.string().min(1, "El nombre del producto/servicio es requerido."),
  price: z.preprocess((a) => parseFloat(z.string().parse(a || "0")), z.number().min(0)),
  billingType: z.enum(['mensual_fijo', 'prorrateo_diario']).default('mensual_fijo'),
});

const rolePriceSchema = z.object({
    role: z.string(),
    plans: z.array(licensePriceSchema).min(1, "Debe haber al menos un plan."),
});

const companySchema = z.object({
  id: z.string(),
  name: z.string().min(1, "El nombre de la empresa es requerido."),
  cif: z.string().min(1, "El CIF/NIF es requerido."),
  address: z.string().min(1, "La dirección es requerida."),
  // Add other company fields as needed
});

const rechargePackSchema = z.object({
  amount: z.preprocess((a) => parseFloat(z.string().parse(a || "0")), z.number().min(1)),
  currency: z.enum(['EUR', 'USD']),
  description: z.string().optional(),
});

const countryRateSchema = z.object({
  country: z.string().min(1, "El país es requerido."),
  pricePerMinute: z.preprocess((a) => parseFloat(z.string().parse(a || "0")), z.number().min(0)),
  currency: z.enum(['EUR', 'USD']),
});


const servicePriceSchema = z.object({
    service: z.string(),
    unit: z.string(),
    price: z.preprocess((a) => parseFloat(z.string().parse(a || "0")), z.number().min(0)),
});

const platformConfigSchema = z.object({
  rolePrices: z.array(rolePriceSchema),
  servicePrices: z.array(servicePriceSchema),
  telephonyRechargePacks: z.array(rechargePackSchema),
  telephonyCountryRates: z.array(countryRateSchema),
  billingDay: z.preprocess((a) => parseInt(z.string().parse(a || "1"), 10), z.number().min(1).max(28)),
  billingEntities: z.array(companySchema),
});

type PlatformConfigValues = z.infer<typeof platformConfigSchema>;

const initialRolePrices: z.infer<typeof rolePriceSchema>[] = [
    { role: "Master", plans: [{ planName: "App + Zeus", price: 50, billingType: 'mensual_fijo' }] },
    { role: "Coordinador", plans: [{ planName: "App + Zeus", price: 35, billingType: 'mensual_fijo' }] },
    { role: "Comercial Interno", plans: [{ planName: "App + Zeus", price: 25, billingType: 'prorrateo_diario' }, { planName: "Solo App", price: 15, billingType: 'prorrateo_diario' }] },
    { role: "Comercial Externo", plans: [{ planName: "App + Zeus", price: 25, billingType: 'prorrateo_diario' }, { planName: "Solo App", price: 15, billingType: 'prorrateo_diario' }] },
    { role: "Backoffice", plans: [{ planName: "App", price: 20, billingType: 'prorrateo_diario' }] },
];

const initialServicePrices = [
    { service: "Tokens de IA", unit: "1000 tokens", price: 0.05 },
    { service: "Número de Teléfono", unit: "mes", price: 5.00 },
];

const initialRechargePacks = [
    { amount: 10, currency: 'EUR', description: "Básico" },
    { amount: 25, currency: 'EUR', description: "Estándar" },
    { amount: 50, currency: 'USD', description: "Pro" },
    { amount: 100, currency: 'USD', description: "Business" },
];

const initialCountryRates = [
    { country: "España", pricePerMinute: 0.015, currency: 'EUR' },
    { country: "EE.UU.", pricePerMinute: 0.020, currency: 'USD' },
    { country: "Reino Unido", pricePerMinute: 0.025, currency: 'EUR' },
    { country: "Colombia", pricePerMinute: 0.080, currency: 'USD' },
];

const initialBillingEntities = [
    { id: 'be-1', name: 'Synergy Business Global S.L.', cif: 'B12345678', address: 'Calle Principal 1, Madrid, España' },
    { id: 'be-2', name: 'Synergy Tech USA LLC', cif: '98-7654321', address: '123 Tech Way, Austin, TX, USA' },
];


function RolePriceCard({ roleIndex, control, removeRole }: { roleIndex: number; control: any; removeRole: (index: number) => void; }) {
    const { fields, append, remove } = useFieldArray({
        control,
        name: `rolePrices.${roleIndex}.plans`
    });

    return (
        <Card>
            <CardHeader>
                <FormField
                    control={control}
                    name={`rolePrices.${roleIndex}.role`}
                    render={({ field }) => (
                        <CardTitle className="flex items-center justify-between">
                            <Input {...field} className="text-xl font-bold border-none shadow-none focus-visible:ring-0 p-0" />
                            <Button type="button" variant="ghost" size="icon" onClick={() => removeRole(roleIndex)}><Trash2 className="h-4 w-4 text-destructive"/></Button>
                        </CardTitle>
                    )}
                />
            </CardHeader>
            <CardContent className="space-y-3">
                {fields.map((field, planIndex) => (
                    <div key={field.id} className="p-2 border rounded-md space-y-3">
                        <div className="flex items-end gap-2">
                             <FormField control={control} name={`rolePrices.${roleIndex}.plans.${planIndex}.planName`} render={({ field }) => ( <FormItem className="flex-1"><FormLabel className="text-xs">Nombre del Producto/Servicio</FormLabel><FormControl><Input placeholder="Ej: App + Zeus" {...field} /></FormControl></FormItem> )}/>
                            <Button type="button" variant="ghost" size="icon" onClick={() => remove(planIndex)}><Trash2 className="h-4 w-4"/></Button>
                        </div>
                        <div className="flex items-end gap-2">
                           <FormField control={control} name={`rolePrices.${roleIndex}.plans.${planIndex}.price`} render={({ field }) => ( <FormItem className="flex-1"><FormLabel className="text-xs">Precio (€/mes)</FormLabel><FormControl><Input type="number" step="0.01" {...field} /></FormControl></FormItem> )}/>
                            <FormField control={control} name={`rolePrices.${roleIndex}.plans.${planIndex}.billingType`} render={({ field }) => (
                                <FormItem className="flex-1">
                                    <FormLabel className="text-xs">Tipo Facturación</FormLabel>
                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                        <FormControl><SelectTrigger><SelectValue/></SelectTrigger></FormControl>
                                        <SelectContent>
                                            <SelectItem value="mensual_fijo">Mensual Fijo</SelectItem>
                                            <SelectItem value="prorrateo_diario">Prorrateo Diario</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </FormItem>
                            )}/>
                        </div>
                    </div>
                ))}
                 <Button type="button" variant="outline" size="sm" onClick={() => append({ planName: "Nuevo Plan", price: 0, billingType: 'mensual_fijo' })}>
                    <PlusCircle className="mr-2 h-4 w-4"/> Añadir Plan
                </Button>
            </CardContent>
        </Card>
    )
}

export default function SuperAdminConfiguracionPage() {
    const { toast } = useToast();
    
    const form = useForm<PlatformConfigValues>({
        resolver: zodResolver(platformConfigSchema),
        defaultValues: {
            rolePrices: initialRolePrices,
            servicePrices: initialServicePrices,
            telephonyRechargePacks: initialRechargePacks,
            telephonyCountryRates: initialCountryRates,
            billingDay: 1,
            billingEntities: initialBillingEntities,
        },
    });

    const { fields: roleFields, append: appendRole, remove: removeRole } = useFieldArray({ control: form.control, name: "rolePrices" });
    const { fields: serviceFields } = useFieldArray({ control: form.control, name: "servicePrices" });
    const { fields: rechargeFields, append: appendRecharge, remove: removeRecharge } = useFieldArray({ control: form.control, name: "telephonyRechargePacks" });
    const { fields: rateFields, append: appendRate, remove: removeRate } = useFieldArray({ control: form.control, name: "telephonyCountryRates" });
    const { fields: entityFields, append: appendEntity, remove: removeEntity } = useFieldArray({ control: form.control, name: "billingEntities" });


    const onSubmit = (data: PlatformConfigValues) => {
        console.log("Saving platform configuration:", data);
        toast({
            title: "Configuración Guardada",
            description: "Los parámetros de la plataforma han sido actualizados.",
        });
    };

    return (
        <div className="flex-1 space-y-6">
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-3xl font-bold">Configuración de la Plataforma</h1>
                            <p className="text-muted-foreground">Define los precios, parámetros de facturación y gestiona los servicios de la plataforma.</p>
                        </div>
                        <Button type="submit">
                            <Settings className="mr-2 h-4 w-4"/>
                            Guardar Configuración
                        </Button>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
                        <div className="lg:col-span-3">
                             <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center justify-between">
                                        <span className="flex items-center gap-2"><DollarSign /> Precios de Licencias por Rol</span>
                                        <Button type="button" variant="outline" size="sm" onClick={() => appendRole({ role: "Nuevo Rol", plans: [{ planName: "App", price: 10, billingType: 'mensual_fijo'}]})}><PlusCircle className="mr-2 h-4 w-4"/>Añadir Rol</Button>
                                    </CardTitle>
                                    <CardDescription>Establece el coste mensual para cada tipo de usuario y plan de servicios.</CardDescription>
                                </CardHeader>
                                <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                   {roleFields.map((field, index) => (
                                       <RolePriceCard key={field.id} roleIndex={index} control={form.control} removeRole={removeRole} />
                                   ))}
                                </CardContent>
                            </Card>
                        </div>

                        <div className="space-y-6">
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2"><Calendar /> Parámetros de Facturación</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <FormField control={form.control} name="billingDay" render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Día del Mes para la Emisión de Facturas</FormLabel>
                                            <FormControl><Input type="number" min="1" max="28" {...field} /></FormControl>
                                            <FormDescription>Se generarán las facturas para todos los clientes en este día de cada mes.</FormDescription>
                                            <FormMessage/>
                                        </FormItem>
                                    )}/>
                                </CardContent>
                            </Card>
                             <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2"><BrainCircuit /> Precios de Servicios de IA</CardTitle>
                                </CardHeader>
                                <CardContent>
                                     <div className="space-y-4">
                                        {serviceFields.map((field, index) => (
                                            <div key={field.id} className="flex items-end gap-2">
                                                <FormField control={form.control} name={`servicePrices.${index}.service`} render={({ field }) => <FormItem className="flex-1"><FormLabel className="text-xs">Servicio</FormLabel><FormControl><Input {...field} readOnly className="bg-muted"/></FormControl></FormItem>}/>
                                                <FormField control={form.control} name={`servicePrices.${index}.unit`} render={({ field }) => <FormItem className="w-28"><FormLabel className="text-xs">Unidad</FormLabel><FormControl><Input {...field} readOnly className="bg-muted"/></FormControl></FormItem>}/>
                                                <FormField control={form.control} name={`servicePrices.${index}.price`} render={({ field }) => <FormItem className="w-24"><FormLabel className="text-xs">Precio (€)</FormLabel><FormControl><Input type="number" step="0.001" {...field}/></FormControl></FormItem>}/>
                                            </div>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                    
                    <Card>
                        <CardHeader>
                             <CardTitle className="flex items-center gap-2"><Phone /> Configuración de Tarifas de Telefonía</CardTitle>
                             <CardDescription>Define los packs de recarga de saldo y el coste por minuto para cada país de destino.</CardDescription>
                        </CardHeader>
                        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="space-y-4">
                                <h3 className="font-semibold">Packs de Recarga de Saldo</h3>
                                {rechargeFields.map((field, index) => (
                                    <div key={field.id} className="flex items-end gap-2">
                                        <FormField control={form.control} name={`telephonyRechargePacks.${index}.amount`} render={({ field }) => <FormItem className="flex-1"><FormLabel>Importe Recarga</FormLabel><FormControl><Input type="number" {...field}/></FormControl></FormItem>}/>
                                        <FormField control={form.control} name={`telephonyRechargePacks.${index}.currency`} render={({ field: selectField }) => <FormItem><FormLabel>Moneda</FormLabel><Select onValueChange={selectField.onChange} value={selectField.value}><FormControl><SelectTrigger className="w-[80px]"><SelectValue/></SelectTrigger></FormControl><SelectContent><SelectItem value="EUR">EUR</SelectItem><SelectItem value="USD">USD</SelectItem></SelectContent></Select></FormItem>} />
                                        <FormField control={form.control} name={`telephonyRechargePacks.${index}.description`} render={({ field }) => <FormItem className="flex-1"><FormLabel>Descripción</FormLabel><FormControl><Input placeholder="Ej: Básico" {...field}/></FormControl></FormItem>}/>
                                        <Button type="button" variant="ghost" size="icon" onClick={() => removeRecharge(index)}><Trash2 className="h-4 w-4"/></Button>
                                    </div>
                                ))}
                                <Button type="button" size="sm" variant="outline" onClick={() => appendRecharge({amount: 0, currency: 'EUR', description: ''})}><PlusCircle className="mr-2 h-4 w-4"/>Añadir Pack</Button>
                            </div>
                            <div className="space-y-4">
                                <h3 className="font-semibold">Tarifas por Minuto y Destino</h3>
                                 {rateFields.map((field, index) => (
                                    <div key={field.id} className="flex items-end gap-2">
                                        <FormField control={form.control} name={`telephonyCountryRates.${index}.country`} render={({ field }) => <FormItem className="flex-1"><FormLabel>País</FormLabel><FormControl><Input placeholder="Ej: Colombia" {...field}/></FormControl></FormItem>}/>
                                        <FormField control={form.control} name={`telephonyCountryRates.${index}.pricePerMinute`} render={({ field }) => <FormItem className="w-32"><FormLabel>Precio/Min</FormLabel><FormControl><Input type="number" step="0.001" {...field}/></FormControl></FormItem>}/>
                                        <FormField control={form.control} name={`telephonyCountryRates.${index}.currency`} render={({ field: selectField }) => <FormItem><FormLabel>Moneda</FormLabel><Select onValueChange={selectField.onChange} value={selectField.value}><FormControl><SelectTrigger className="w-[80px]"><SelectValue/></SelectTrigger></FormControl><SelectContent><SelectItem value="EUR">EUR</SelectItem><SelectItem value="USD">USD</SelectItem></SelectContent></Select></FormItem>} />
                                        <Button type="button" variant="ghost" size="icon" onClick={() => removeRate(index)}><Trash2 className="h-4 w-4"/></Button>
                                    </div>
                                ))}
                                <Button type="button" size="sm" variant="outline" onClick={() => appendRate({country: "", pricePerMinute: 0, currency: 'EUR'})}><PlusCircle className="mr-2 h-4 w-4"/>Añadir Tarifa</Button>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2"><Building/> Entidades de Facturación</CardTitle>
                            <CardDescription>Gestiona tus diferentes razones sociales para la facturación internacional.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {entityFields.map((field, index) => (
                                <div key={field.id} className="p-4 border rounded-lg space-y-4">
                                    <FormField control={form.control} name={`billingEntities.${index}.name`} render={({ field }) => ( <FormItem><FormLabel>Nombre Fiscal</FormLabel><FormControl><Input {...field}/></FormControl></FormItem> )} />
                                    <div className="grid grid-cols-2 gap-4">
                                         <FormField control={form.control} name={`billingEntities.${index}.cif`} render={({ field }) => ( <FormItem><FormLabel>CIF/NIF/Tax ID</FormLabel><FormControl><Input {...field}/></FormControl></FormItem> )}/>
                                         <FormField control={form.control} name={`billingEntities.${index}.address`} render={({ field }) => ( <FormItem><FormLabel>Dirección Fiscal</FormLabel><FormControl><Input {...field}/></FormControl></FormItem> )}/>
                                    </div>
                                    <Button type="button" variant="ghost" size="sm" className="text-destructive" onClick={() => removeEntity(index)}><Trash2 className="mr-2 h-4 w-4"/>Eliminar Entidad</Button>
                                </div>
                            ))}
                             <Button type="button" variant="outline" onClick={() => appendEntity({ id: `be-${Date.now()}`, name: '', cif: '', address: ''})}>
                                <PlusCircle className="mr-2 h-4 w-4"/>Añadir Entidad de Facturación
                            </Button>
                        </CardContent>
                    </Card>
                </form>
            </Form>
        </div>
    );
}
