
"use client";

import * as React from "react";
import { useForm, useFieldArray, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Globe, PlusCircle, Trash2, Building, Map, ShieldAlert, Percent } from "lucide-react";
import { useAuth } from "@/context/auth-context";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Check, ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { Tour, TourStep } from "@/components/ui/tour";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";


// Extensible tax data structure
const taxDataByCountry: Record<string, { currency: string; taxes: { name: string; rate: number; type: 'add' | 'subtract' }[] }> = {
    "España": { 
        currency: "EUR",
        taxes: [
            { name: "IVA General (21%)", rate: 21, type: 'add' }, 
            { name: "IVA Reducido (10%)", rate: 10, type: 'add' }, 
            { name: "IVA Superreducido (4%)", rate: 4, type: 'add' },
            { name: "Retención IRPF (-15%)", rate: 15, type: 'subtract' },
            { name: "Retención IRPF (-7%)", rate: 7, type: 'subtract' },
        ] 
    },
    "Portugal": { currency: "EUR", taxes: [{ name: "IVA Normal (23%)", rate: 23, type: 'add' }] },
    "Italia": { currency: "EUR", taxes: [{ name: "IVA Ordinaria (22%)", rate: 22, type: 'add' }] },
    "México": { currency: "MXN", taxes: [{ name: "IVA (16%)", rate: 16, type: 'add' }] },
    "Estados Unidos": { currency: "USD", taxes: [{ name: "Sales Tax (varies)", rate: 8, type: 'add' }] },
};

const countryOptions = Object.keys(taxDataByCountry).map(country => ({ label: country, value: country }));
const currencyOptions = ["EUR", "USD", "GBP", "MXN"];

const taxConfigSchema = z.object({
  country: z.string().min(1, "El país es requerido."),
  taxName: z.string().min(1, "El nombre del impuesto es requerido."),
  taxRate: z.preprocess((a) => parseFloat(z.string().parse(a || "0")), z.number()),
  taxType: z.enum(['add', 'subtract']),
  currency: z.string().min(1, "La moneda es requerida."),
});

const companySchema = z.object({
  name: z.string().min(1, "El nombre fiscal es requerido."),
  nombreComercial: z.string().min(1, "El nombre comercial es requerido."),
  cif: z.string().min(1, "El CIF/NIF es requerido."),
  address: z.string().min(1, "La dirección fiscal es requerida."),
  email: z.string().email("El formato del email no es válido."),
  phone: z.string().min(1, "El teléfono es requerido."),
  taxSettings: z.array(taxConfigSchema).optional(),
});

const companySettingsSchema = z.object({
  companies: z.array(companySchema),
});

type CompanySettingsValues = z.infer<typeof companySettingsSchema>;

const initialCompanies: z.infer<typeof companySchema>[] = [
  { 
      name: "Synergy Sales Hub S.L.", 
      nombreComercial: "Synergy", 
      cif: "B12345678", 
      address: "Calle de la Innovación 123, 28080 Madrid, España", 
      email: "contacto@synergysales.com", 
      phone: "+34 912 345 678",
      taxSettings: [
        { country: "España", taxName: "IVA General (21%)", taxRate: 21, taxType: 'add' as const, currency: "EUR" },
        { country: "España", taxName: "Retención IRPF (-15%)", taxRate: 15, taxType: 'subtract' as const, currency: "EUR" },
      ]
  }
];

const tourSteps: TourStep[] = [
    {
        selector: '#empresas-card',
        title: 'Gestión de Empresas',
        content: 'Aquí puedes definir los datos fiscales y los impuestos aplicables para cada una de tus empresas. Cada tarjeta representa una entidad legal diferente que puede emitir facturas.',
    },
    {
        selector: '#tax-settings-section-0',
        title: 'Configuración de Impuestos',
        content: 'Dentro de cada empresa, puedes configurar los impuestos específicos que aplicarán a sus facturas. Puedes añadir múltiples impuestos o retenciones para una misma empresa.',
    },
     {
        selector: '#guardar-settings',
        title: 'Guardar Configuración',
        content: 'Una vez que hayas realizado todos los cambios en tus empresas y sus impuestos, haz clic aquí para guardarlos de forma permanente en el sistema.',
    },
];

export default function EmpresaSettingsPage() {
    const { toast } = useToast();
    const { currentRole } = useAuth();
    const isMaster = currentRole === 'Master';
    const isManager = currentRole === 'Master' || currentRole === 'Coordinador' || currentRole === 'Backoffice';
    const [isTourOpen, setIsTourOpen] = React.useState(false);

    const form = useForm<CompanySettingsValues>({
        resolver: zodResolver(companySettingsSchema),
        defaultValues: {
            companies: initialCompanies,
        }
    });

    const { fields: companyFields, append: appendCompany, remove: removeCompany } = useFieldArray({
        control: form.control, name: "companies"
    });
    
    const onSubmit = (data: CompanySettingsValues) => {
        console.log("Saving settings:", data);
        toast({
            title: "Configuración Guardada",
            description: "Los datos de las empresas y los impuestos han sido actualizados.",
        });
    };
    
    if (!isManager) {
        return (
            <div className="flex-1 space-y-6 p-4 md:p-8">
                 <Alert variant="destructive">
                    <ShieldAlert className="h-4 w-4" />
                    <AlertTitle>Acceso Denegado</AlertTitle>
                    <AlertDescription>
                        No tienes los permisos necesarios para acceder a esta sección. Por favor, contacta con un administrador.
                    </AlertDescription>
                </Alert>
            </div>
        )
    }

    return (
        <div className="flex-1 space-y-6 p-4 md:p-8">
             <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold">Configuración de Empresas e Impuestos</h1>
                    <p className="text-muted-foreground">
                        Define los datos fiscales y los impuestos aplicables para la facturación.
                    </p>
                </div>
                 <Button variant="outline" onClick={() => setIsTourOpen(true)}>
                    <Map className="mr-2 h-4 w-4" />
                    Hacer un Tour
                </Button>
            </div>

            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                    <Card id="empresas-card">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2"><Building/> Entidades Fiscales</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                           {companyFields.map((companyField, companyIndex) => (
                               <div key={companyField.id} className="p-4 border rounded-lg space-y-6 relative bg-card">
                                    {isMaster && (
                                        <Button 
                                            type="button" 
                                            variant="ghost" 
                                            size="icon" 
                                            className="absolute top-2 right-2 text-destructive"
                                            onClick={() => removeCompany(companyIndex)}>
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    )}
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <FormField control={form.control} name={`companies.${companyIndex}.name`} render={({ field }) => ( <FormItem><FormLabel>Nombre Fiscal</FormLabel><FormControl><Input {...field} disabled={!isMaster} /></FormControl><FormMessage /></FormItem> )}/>
                                        <FormField control={form.control} name={`companies.${companyIndex}.nombreComercial`} render={({ field }) => ( <FormItem><FormLabel>Nombre Comercial (p/ Cliente)</FormLabel><FormControl><Input {...field} disabled={!isMaster} /></FormControl><FormMessage /></FormItem> )}/>
                                    </div>
                                     <FormField control={form.control} name={`companies.${companyIndex}.cif`} render={({ field }) => ( <FormItem><FormLabel>CIF/NIF</FormLabel><FormControl><Input {...field} disabled={!isMaster} /></FormControl><FormMessage /></FormItem> )}/>
                                    <FormField control={form.control} name={`companies.${companyIndex}.address`} render={({ field }) => ( <FormItem><FormLabel>Dirección Fiscal</FormLabel><FormControl><Input {...field} disabled={!isMaster} /></FormControl><FormMessage /></FormItem> )}/>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <FormField control={form.control} name={`companies.${companyIndex}.email`} render={({ field }) => ( <FormItem><FormLabel>Email</FormLabel><FormControl><Input type="email" {...field} disabled={!isMaster} /></FormControl><FormMessage /></FormItem> )}/>
                                        <FormField control={form.control} name={`companies.${companyIndex}.phone`} render={({ field }) => ( <FormItem><FormLabel>Teléfono</FormLabel><FormControl><Input {...field} disabled={!isMaster} /></FormControl><FormMessage /></FormItem> )}/>
                                    </div>
                                    
                                    <Separator/>

                                    <div id={`tax-settings-section-${companyIndex}`} className="space-y-4 pt-2">
                                        <h4 className="text-md font-semibold flex items-center gap-2 text-muted-foreground"><Percent/> Configuración de Impuestos para {form.watch(`companies.${companyIndex}.name`)}</h4>
                                        <TaxSettingsArray companyIndex={companyIndex} form={form} isMaster={isMaster} />
                                    </div>
                               </div>
                           ))}
                           {isMaster && <Button type="button" variant="outline" size="sm" onClick={() => appendCompany({ name: "", nombreComercial: "", cif: "", address: "", email: "", phone: "", taxSettings: [] })}><PlusCircle className="mr-2 h-4 w-4" />Añadir Empresa</Button>}
                        </CardContent>
                    </Card>
                    
                    {isMaster && ( <div className="flex justify-end"><Button id="guardar-settings" type="submit">Guardar Configuración</Button></div> )}
                </form>
            </Form>
            <Tour steps={tourSteps} isOpen={isTourOpen} onOpenChange={setIsTourOpen} />
        </div>
    );
}


// --- Sub-component for Tax Settings Array ---
function TaxSettingsArray({ companyIndex, form, isMaster }: { companyIndex: number; form: any; isMaster: boolean }) {
    const { fields, append, remove } = useFieldArray({
        control: form.control,
        name: `companies.${companyIndex}.taxSettings`,
    });

    const watchedTaxSettings = form.watch(`companies.${companyIndex}.taxSettings`);

    return (
        <div className="space-y-4">
            {fields.map((field, taxIndex) => {
                const selectedCountry = watchedTaxSettings?.[taxIndex]?.country;
                const countryTaxOptions = selectedCountry ? taxDataByCountry[selectedCountry]?.taxes : [];
                return (
                    <div key={field.id} className="grid grid-cols-1 md:grid-cols-[1fr,1fr,120px,120px,100px,auto] gap-2 items-end p-3 border rounded-md bg-muted/50">
                        <FormField control={form.control} name={`companies.${companyIndex}.taxSettings.${taxIndex}.country`} render={({ field: controllerField }) => (<FormItem><FormLabel>País</FormLabel><Popover><PopoverTrigger asChild><FormControl><Button variant="outline" role="combobox" disabled={!isMaster} className={cn("w-full justify-between bg-background", !controllerField.value && "text-muted-foreground")}>{controllerField.value || "Selecciona un país"}<ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" /></Button></FormControl></PopoverTrigger><PopoverContent className="w-[300px] p-0"><Command><CommandInput placeholder="Buscar país..." /><CommandEmpty>No se encontró.</CommandEmpty><CommandGroup>{countryOptions.map((option) => (<CommandItem value={option.label} key={option.value} onSelect={() => { form.setValue(`companies.${companyIndex}.taxSettings.${taxIndex}.country`, option.value); form.setValue(`companies.${companyIndex}.taxSettings.${taxIndex}.taxName`, ""); const countryData = taxDataByCountry[option.value]; if (countryData) { form.setValue(`companies.${companyIndex}.taxSettings.${taxIndex}.currency`, countryData.currency); } }}> <Check className={cn("mr-2 h-4 w-4", option.value === controllerField.value ? "opacity-100" : "opacity-0")} />{option.label}</CommandItem>))}</CommandGroup></Command></PopoverContent></Popover></FormItem> )}/>

                        {countryTaxOptions && countryTaxOptions.length > 0 ? (
                             <FormField control={form.control} name={`companies.${companyIndex}.taxSettings.${taxIndex}.taxName`} render={({ field }) => (<FormItem><FormLabel>Nombre Impuesto</FormLabel><Select onValueChange={(value) => { const selectedTax = countryTaxOptions.find(t => t.name === value); if (selectedTax) { form.setValue(`companies.${companyIndex}.taxSettings.${taxIndex}.taxName`, selectedTax.name); form.setValue(`companies.${companyIndex}.taxSettings.${taxIndex}.taxRate`, selectedTax.rate); form.setValue(`companies.${companyIndex}.taxSettings.${taxIndex}.taxType`, selectedTax.type); } }} value={field.value} disabled={!isMaster}><FormControl><SelectTrigger className="bg-background"><SelectValue placeholder="Selecciona un tipo" /></SelectTrigger></FormControl><SelectContent>{countryTaxOptions.map(tax => (<SelectItem key={tax.name} value={tax.name}>{tax.name}</SelectItem>))}</SelectContent></Select></FormItem>)}/>
                        ) : (
                             <FormField control={form.control} name={`companies.${companyIndex}.taxSettings.${taxIndex}.taxName`} render={({ field }) => ( <FormItem><FormLabel>Nombre Impuesto</FormLabel><FormControl><Input className="bg-background" placeholder="Ej: IVA" {...field} disabled={!isMaster} /></FormControl></FormItem> )}/>
                        )}
                        <FormField control={form.control} name={`companies.${companyIndex}.taxSettings.${taxIndex}.taxRate`} render={({ field }) => (<FormItem><FormLabel>Tasa (%)</FormLabel><FormControl><Input className="bg-background" type="number" placeholder="21" {...field} disabled={!isMaster} /></FormControl></FormItem>)}/>
                        <FormField control={form.control} name={`companies.${companyIndex}.taxSettings.${taxIndex}.taxType`} render={({ field }) => (<FormItem><FormLabel>Cálculo</FormLabel><Select onValueChange={field.onChange} value={field.value} disabled={!isMaster}><FormControl><SelectTrigger className="bg-background"><SelectValue/></SelectTrigger></FormControl><SelectContent><SelectItem value="add">Sumar</SelectItem><SelectItem value="subtract">Restar</SelectItem></SelectContent></Select></FormItem>)}/>
                        <FormField control={form.control} name={`companies.${companyIndex}.taxSettings.${taxIndex}.currency`} render={({ field }) => (<FormItem><FormLabel>Moneda</FormLabel><Select onValueChange={field.onChange} value={field.value} disabled={!isMaster}><FormControl><SelectTrigger className="bg-background"><SelectValue/></SelectTrigger></FormControl><SelectContent>{currencyOptions.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent></Select></FormItem>)}/>

                         {isMaster && ( <Button type="button" variant="ghost" size="icon" onClick={() => remove(taxIndex)}><Trash2 className="h-4 w-4 text-destructive" /></Button> )}
                    </div>
                );
            })}
            {isMaster && ( <div className="flex justify-start"><Button type="button" variant="outline" size="sm" onClick={() => append({ country: "España", taxName: "", taxRate: 0, taxType: 'add', currency: "EUR" })}><PlusCircle className="mr-2 h-4 w-4" />Añadir Impuesto</Button></div> )}
        </div>
    );
}
