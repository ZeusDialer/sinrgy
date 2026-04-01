"use client";

import { useState, useEffect } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Plus, RefreshCcw, Link, Copy, ShoppingCart, Shield, Phone, Zap, Banknote, X, ArrowRight, PlusCircle, Building, DollarSign } from "lucide-react";
import { ScrollArea } from "./ui/scroll-area";
import { validateIBAN } from "@/lib/ibanValidator";
import { Separator } from "./ui/separator";
import { useToast } from "@/hooks/use-toast";
import type { Campaign, CampaignField, CampaignType, InvoicingType } from "@/app/gestion/campanas/page";
import { mockCompanies } from "@/app/gestion/campanas/page";
import { Card, CardContent, CardHeader, CardTitle, CardDescription as UiCardDescription } from "./ui/card"; // Renamed to avoid conflict
import { Textarea } from "./ui/textarea";
import { Switch } from "./ui/switch";


// Schemas y tipos
const zeusFields = [
    "lead_id", "vendor_lead_code", "list_id", "gmt_offset_now", "phone_code", "phone_number",
    "title", "first_name", "middle_initial", "last_name", "address1", "address2", "address3",
    "city", "state", "province", "postal_code", "country_code", "gender", "date_of_birth",
    "alt_phone", "email", "security_phrase", "comments", "status", "rank", "owner",
    "user", "pass", "campaign", "phone_login", "original_phone_login", "phone_pass", "fronter", "closer",
    "group", "channel_group", "SQLdate", "epoch", "uniqueid", "customer_zap_channel", "server_ip",
    "conf_exten", "session_id", "in_group_id", "user_group"
].sort();

const urlParamSchema = z.object({
    paramName: z.string().min(1, "El nombre es requerido."),
    vicidialField: z.string().min(1, "Debes seleccionar un campo de Vicidial."),
});

const campaignFieldSchema = z.object({
    label: z.string().min(1, "El nombre del campo es requerido."),
    vicidialField: z.string().optional().describe("El campo de Zeus al que se mapea."),
    required: z.boolean().default(false),
    validationType: z.string().optional(),
    minLength: z.union([z.string(), z.number()]).transform(val => val ? Number(val) : undefined).optional(),
    maxLength: z.union([z.string(), z.number()]).transform(val => val ? Number(val) : undefined).optional(),
});

const campaignSchema = z.object({
  name: z.string().min(1, "El nombre de la campaña es requerido."),
  type: z.custom<CampaignType>(),
  companyId: z.string().min(1, "Debes seleccionar una empresa para la facturación."),
  accountNumber: z.string().optional().refine(iban => !iban || validateIBAN(iban), { message: "El IBAN no es válido" }),
  fields: z.array(campaignFieldSchema).optional(),
  externalUrl: z.string().url("Debe ser una URL válida.").optional().or(z.literal('')),
  urlParams: z.array(urlParamSchema).optional(),
  invoicingType: z.custom<InvoicingType>(),
  clientDescription: z.string().optional(),
  createClientProfile: z.boolean().default(true),
  showFinancials: z.boolean().default(true),
});

type CampaignFormValues = z.infer<typeof campaignSchema>;


const campaignTemplates: Record<string, CampaignField[]> = {
    'Genérica': [ { label: "Nombre Cliente", vicidialField: "first_name", required: true }, { label: "Apellidos", vicidialField: "last_name", required: true }, { label: "Teléfono", vicidialField: "phone_number", required: true, validationType: 'phone' }, { label: "Email", vicidialField: "email", required: false, validationType: 'email' } ],
    'Energía': [ { label: 'Nombre Titular', vicidialField: 'first_name', required: true }, { label: 'Apellidos Titular', vicidialField: 'last_name', required: true }, { label: 'DNI/CIF', vicidialField: 'vendor_lead_code', required: true, validationType: 'dni_cif', minLength: 9, maxLength: 9 }, { label: 'Teléfono', vicidialField: 'phone_number', required: true, validationType: 'phone', minLength: 9, maxLength: 12 }, { label: 'Email', vicidialField: 'email', required: true, validationType: 'email' }, { label: 'Dirección Suministro', vicidialField: 'address1', required: true }, { label: 'Código Postal', vicidialField: 'postal_code', required: true, validationType: 'number', minLength: 5, maxLength: 5 }, { label: 'CUPS Luz', required: true, validationType: 'cups', minLength: 20, maxLength: 22 }, { label: 'CUPS Gas', required: false, validationType: 'cups', minLength: 20, maxLength: 22 }, { label: 'Peaje', required: false }, { label: 'Compañía Actual', required: false }, ],
    'Telefonía': [ { label: 'Nombre Titular', vicidialField: 'first_name', required: true }, { label: 'DNI/CIF', vicidialField: 'vendor_lead_code', required: true, validationType: 'dni_cif', minLength: 9, maxLength: 9 }, { label: 'Teléfono de Contacto', vicidialField: 'phone_number', required: true, validationType: 'phone', minLength: 9, maxLength: 12 }, { label: 'Email', vicidialField: 'email', required: true, validationType: 'email' }, { label: 'Dirección Instalación', vicidialField: 'address1', required: true }, { label: 'Operador Actual', required: false }, { label: 'Permanencia (meses)', required: false, validationType: 'number' }, { label: 'Número a portar', required: true, validationType: 'phone', minLength: 9, maxLength: 9 }, ],
    'Cobranzas': [ { label: 'Nombre Deudor', vicidialField: 'first_name', required: true }, { label: 'DNI/CIF', vicidialField: 'vendor_lead_code', required: true, validationType: 'dni_cif' }, { label: 'Nº Expediente', vicidialField: 'lead_id', required: true }, { label: 'Teléfono', vicidialField: 'phone_number', required: true, validationType: 'phone' }, { label: 'Deuda Total', vicidialField: 'comments', required: true, validationType: 'number' }, ],
};

const defaultValues: CampaignFormValues = {
  name: "",
  type: "Genérica" as CampaignType,
  companyId: "",
  accountNumber: "",
  fields: campaignTemplates['Genérica'],
  externalUrl: "",
  urlParams: [{ paramName: "", vicidialField: "" }],
  invoicingType: 'none',
  clientDescription: "",
  createClientProfile: true,
  showFinancials: true,
};

interface CampaignCreationDialogProps {
    open: boolean;
    onOpenChange: (isOpen: boolean) => void;
    editingCampaign: Campaign | null;
    onSave: (data: Campaign) => void;
    onCancel: () => void;
}

export function CampaignCreationDialog({ open, onOpenChange, editingCampaign, onSave, onCancel }: CampaignCreationDialogProps) {
    const { toast } = useToast();
    const isEditing = !!editingCampaign;

    const form = useForm<CampaignFormValues>({
        resolver: zodResolver(campaignSchema),
        defaultValues,
    });

    const { fields, append, remove, replace } = useFieldArray({ control: form.control, name: "fields" });
    const { fields: urlParamFields, append: appendUrlParam, remove: removeUrlParam } = useFieldArray({ control: form.control, name: "urlParams" });

    const campaignType = form.watch("type");
    const externalUrl = form.watch("externalUrl");
    const urlParams = form.watch("urlParams");
    
    useEffect(() => {
        if(open) {
            if (editingCampaign) {
                form.reset({
                    name: editingCampaign.name,
                    type: editingCampaign.type,
                    companyId: editingCampaign.companyId || "",
                    accountNumber: editingCampaign.accountNumber || "",
                    fields: editingCampaign.fields,
                    externalUrl: editingCampaign.externalUrl || "",
                    urlParams: editingCampaign.urlParams && editingCampaign.urlParams.length > 0 ? editingCampaign.urlParams : [{ paramName: "", vicidialField: "" }],
                    invoicingType: editingCampaign.invoicingType,
                    clientDescription: editingCampaign.clientDescription || "",
                    createClientProfile: editingCampaign.createClientProfile,
                    showFinancials: editingCampaign.showFinancials,
                });
            } else {
                form.reset(defaultValues);
            }
        }
    }, [open, editingCampaign, form]);

    useEffect(() => {
        if (!isEditing && campaignType && campaignTemplates[campaignType]) {
            const template = campaignTemplates[campaignType];
            replace(template);
        }
    }, [campaignType, isEditing, replace]);


    const onSubmit = (data: CampaignFormValues) => {
        onSave({ ...data, id: editingCampaign?.id || '', status: editingCampaign?.status || 'Borrador', fields: data.fields || [], urlParams: data.urlParams || [] });
        onOpenChange(false);
    };

    const handleOpenChange = (isOpen: boolean) => {
        if(!isOpen) {
            onCancel();
        }
        onOpenChange(isOpen);
    }
    
    const generateFinalUrl = () => {
        const params = new URLSearchParams();
        (urlParams || []).forEach(p => {
            if(p.paramName && p.vicidialField) {
                params.append(p.paramName, `--A--${p.vicidialField}--B--`);
            }
        });
        const queryString = params.toString();
        return `${externalUrl || 'https://tu-dominio.com'}${queryString ? `?${queryString}` : ''}`;
    }

    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text);
        toast({ title: "Copiado", description: "El código del iframe se ha copiado al portapapeles." });
    }

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogContent className="max-w-4xl">
                <DialogHeader>
                     <DialogTitle>{isEditing ? `Editando Campaña: "${editingCampaign?.name}"` : 'Crear Nueva Campaña'}</DialogTitle>
                     <DialogDescription>{isEditing ? 'Modifica los datos de la campaña y haz clic en "Actualizar Campaña".' : 'Rellena este formulario para añadir una nueva campaña al sistema.'}</DialogDescription>
                </DialogHeader>
                <ScrollArea className="max-h-[70vh] pr-4">
                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 pt-4">
                            <div className="space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <FormField control={form.control} name="name" render={({ field }) => ( <FormItem><FormLabel>Nombre de la Campaña</FormLabel><FormControl><Input placeholder="Ej: Campaña Especial Fibra Óptica" {...field} /></FormControl><FormMessage /></FormItem> )}/>
                                    <FormField control={form.control} name="type" render={({ field }) => (
                                        <FormItem><FormLabel>Tipo de Campaña</FormLabel>
                                        <Select onValueChange={field.onChange} value={field.value}>
                                            <FormControl><SelectTrigger><SelectValue placeholder="Selecciona un tipo..." /></SelectTrigger></FormControl>
                                            <SelectContent>
                                                <SelectItem value="TPV Virtual"><ShoppingCart className="inline h-4 w-4 mr-2"/>TPV Virtual (Venta Productos)</SelectItem>
                                                <SelectItem value="Genérica"><Shield className="inline h-4 w-4 mr-2"/>Genérica (Formulario Synergy)</SelectItem>
                                                <SelectItem value="Energía"><Zap className="inline h-4 w-4 mr-2"/>Energía (Formulario Synergy)</SelectItem>
                                                <SelectItem value="Telefonía"><Phone className="inline h-4 w-4 mr-2"/>Telefonía (Formulario Synergy)</SelectItem>
                                                <SelectItem value="Cobranzas"><Banknote className="inline h-4 w-4 mr-2"/>Cobranzas (Formulario Synergy)</SelectItem>
                                                <SelectItem value="URL Externa (iframe)"><Link className="inline h-4 w-4 mr-2"/>URL Externa (iframe)</SelectItem>
                                            </SelectContent>
                                        </Select><FormMessage /></FormItem>
                                    )}/>
                                </div>
                                
                                 <FormField
                                    control={form.control}
                                    name="companyId"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel className="flex items-center gap-2"><Building className="h-4 w-4"/>Empresa Facturadora</FormLabel>
                                            <Select onValueChange={field.onChange} value={field.value}>
                                                <FormControl><SelectTrigger><SelectValue placeholder="Selecciona la empresa que factura esta campaña..." /></SelectTrigger></FormControl>
                                                <SelectContent>
                                                    {mockCompanies.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                     <FormField control={form.control} name="accountNumber" render={({ field }) => ( <FormItem><FormLabel>IBAN de la cuenta bancaria (Opcional)</FormLabel><FormControl><Input placeholder="ES91 2100 0418 4502 0005 1332" {...field} /></FormControl><FormMessage /></FormItem> )}/>
                                     <FormField control={form.control} name="invoicingType" render={({ field }) => (
                                        <FormItem><FormLabel>Tipo de Facturación</FormLabel>
                                            <Select onValueChange={field.onChange} value={field.value}>
                                                <FormControl><SelectTrigger><SelectValue placeholder="Selecciona un modo de facturación..." /></SelectTrigger></FormControl>
                                                <SelectContent>
                                                    <SelectItem value="none">No Facturar</SelectItem>
                                                    <SelectItem value="single">Factura Única</SelectItem>
                                                    <SelectItem value="recurring">Factura Recurrente</SelectItem>
                                                </SelectContent>
                                            </Select>
                                            <FormDescription>Define si esta campaña genera facturas al cliente y de qué tipo.</FormDescription>
                                        <FormMessage /></FormItem>
                                    )}/>
                                </div>

                                <div>
                                    <FormField control={form.control} name="clientDescription" render={({ field }) => ( <FormItem><FormLabel>Descripción para el Cliente</FormLabel><FormControl><Textarea placeholder="Describe brevemente la campaña para el cliente final. Ej: Disfruta de un precio fijo en tu factura de la luz..." {...field} /></FormControl><FormDescription>Esta descripción se mostrará en el portal del cliente.</FormDescription><FormMessage /></FormItem> )}/>
                                </div>

                                 <FormField
                                    control={form.control}
                                    name="createClientProfile"
                                    render={({ field }) => (
                                        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                                            <div className="space-y-0.5">
                                                <FormLabel className="text-base">Crear Portal de Cliente y Enviar Acceso</FormLabel>
                                                <FormDescription>
                                                    Si se activa, cada venta creará un perfil de cliente con acceso a su portal. Desactívalo para ventas únicas sin seguimiento.
                                                </FormDescription>
                                            </div>
                                            <FormControl>
                                                <Switch
                                                    checked={field.value}
                                                    onCheckedChange={field.onChange}
                                                />
                                            </FormControl>
                                        </FormItem>
                                    )}
                                />
                                 <FormField
                                    control={form.control}
                                    name="showFinancials"
                                    render={({ field }) => (
                                        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                                            <div className="space-y-0.5">
                                                <FormLabel className="text-base flex items-center gap-2"><DollarSign className="h-4 w-4"/>Mostrar Datos Económicos</FormLabel>
                                                <FormDescription>
                                                    Si se activa, los datos de comisiones y rentabilidad de esta campaña serán visibles en los dashboards.
                                                </FormDescription>
                                            </div>
                                            <FormControl>
                                                <Switch
                                                    checked={field.value}
                                                    onCheckedChange={field.onChange}
                                                />
                                            </FormControl>
                                        </FormItem>
                                    )}
                                />
                               
                                <Separator />

                                {campaignType === 'URL Externa (iframe)' ? (
                                    <div className="space-y-4" id="external-url-section">
                                        <FormField control={form.control} name="externalUrl" render={({ field }) => ( <FormItem><FormLabel>URL de la Página a Embeber</FormLabel><FormControl><Input placeholder="https://tu-dominio.com/formulario" {...field} /></FormControl><FormMessage /></FormItem> )}/>
                                        <div>
                                            <Label>Mapeo de Parámetros URL (Vicidial → URL)</Label>
                                             <div className="p-3 border rounded-lg space-y-3 mt-2">
                                                {urlParamFields.map((field, index) => (
                                                    <div key={field.id} className="flex items-end gap-2">
                                                         <FormField control={form.control} name={`urlParams.${index}.paramName`} render={({ field }) => ( <FormItem className="flex-1"><FormLabel className="text-xs text-muted-foreground">Nombre Parámetro URL</FormLabel><FormControl><Input placeholder="ej: nombre_cliente" {...field} /></FormControl></FormItem>)}/>
                                                         <ArrowRight className="h-5 w-5 text-muted-foreground mb-2"/>
                                                          <FormField control={form.control} name={`urlParams.${index}.vicidialField`} render={({ field }) => ( <FormItem className="flex-1"><FormLabel className="text-xs text-muted-foreground">Campo de Vicidial</FormLabel><Select onValueChange={field.onChange} value={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Seleccionar campo..." /></SelectTrigger></FormControl><SelectContent><ScrollArea className="h-48">{zeusFields.map(vf => <SelectItem key={vf} value={vf}>{vf}</SelectItem>)}</ScrollArea></SelectContent></Select></FormItem>)}/>
                                                          <Button type="button" variant="ghost" size="icon" onClick={() => removeUrlParam(index)}><X className="h-4 w-4 text-destructive"/></Button>
                                                    </div>
                                                ))}
                                                <Button type="button" variant="outline" size="sm" onClick={() => appendUrlParam({ paramName: "", vicidialField: "" })}><Plus className="mr-2 h-4 w-4" />Añadir Parámetro</Button>
                                             </div>
                                        </div>
                                        <Card>
                                            <CardHeader className="pb-2">
                                                <CardTitle className="text-base">Código para el Script de Vicidial</CardTitle>
                                                <UiCardDescription>Copia y pega este código en el "Script Text" de tu script en Vicidial.</UiCardDescription>
                                            </CardHeader>
                                            <CardContent>
                                                <div className="p-2 bg-muted rounded-md font-mono text-xs relative">
                                                    <code>
                                                        {`<iframe src="${generateFinalUrl()}" width="100%" height="600px" frameborder="0"></iframe>`}
                                                    </code>
                                                    <Button type="button" size="icon" variant="ghost" className="absolute top-1 right-1 h-7 w-7" onClick={() => copyToClipboard(`<iframe src="${generateFinalUrl()}" width="100%" height="600px" frameborder="0"></iframe>`)}><Copy className="h-4 w-4" /></Button>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    </div>
                                ) : campaignType === 'TPV Virtual' ? (
                                    <div className="p-4 border-2 border-dashed rounded-lg text-center">
                                        <ShoppingCart className="mx-auto h-12 w-12 text-muted-foreground" />
                                        <h4 className="mt-2 text-lg font-semibold">Campaña de TPV Virtual</h4>
                                        <p className="text-sm text-muted-foreground">Este tipo de campaña utilizará la interfaz del Terminal Punto de Venta. No se necesitan campos adicionales aquí. Los productos se gestionan desde la sección de "Gestión de Productos".</p>
                                    </div>
                                ) : (
                                    <FormItem id="campaign-fields-section">
                                        <FormLabel>Campos del Formulario (Plantilla de {campaignType})</FormLabel>
                                        <div className="p-3 border rounded-lg space-y-3">
                                            {fields.map((field, index) => (
                                                <div key={field.id} className="p-4 rounded-md border bg-muted/30 space-y-4">
                                                    <div className="flex items-start gap-3">
                                                        <div className="flex-1 grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                                                            <FormField control={form.control} name={`fields.${index}.label`} render={({ field }) => ( <FormItem><FormLabel className="text-xs text-muted-foreground">Nombre en Formulario</FormLabel><FormControl><Input placeholder="Ej: Nombre Cliente" {...field} /></FormControl></FormItem> )}/>
                                                            <ArrowRight className="h-4 w-4 mt-6 text-muted-foreground" />
                                                            <FormField control={form.control} name={`fields.${index}.vicidialField`} render={({ field }) => ( <FormItem><FormLabel className="text-xs text-muted-foreground">Campo de Origen en Zeus</FormLabel><Select onValueChange={field.onChange} value={field.value || "none"}><FormControl><SelectTrigger><SelectValue placeholder="Seleccionar campo de Zeus..." /></SelectTrigger></FormControl><SelectContent><ScrollArea className="h-48"><SelectItem value="none">-- No Mapear --</SelectItem>{zeusFields.map(vf => <SelectItem key={vf} value={vf}>{vf}</SelectItem>)}</ScrollArea></SelectContent></Select></FormItem> )}/>
                                                        </div>
                                                        <div className="flex flex-col items-center gap-2 pt-1.5">
                                                            <Label className="text-xs text-muted-foreground">Requerido</Label>
                                                            <FormField control={form.control} name={`fields.${index}.required`} render={({ field: switchField }) => ( <FormItem><FormControl><Switch checked={switchField.value} onCheckedChange={switchField.onChange} /></FormControl></FormItem> )}/>
                                                        </div>
                                                        <Button type="button" variant="ghost" size="icon" onClick={() => remove(index)}><X className="h-4 w-4" /></Button>
                                                    </div>
                                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                                        <FormField control={form.control} name={`fields.${index}.validationType`} render={({ field: selectField }) => ( <FormItem><FormLabel className="text-xs">Validación</FormLabel><Select onValueChange={selectField.onChange} value={selectField.value || 'none'}><FormControl><SelectTrigger><SelectValue placeholder="Ninguna" /></SelectTrigger></FormControl><SelectContent><SelectItem value="none">Ninguna</SelectItem><SelectItem value="text">Texto</SelectItem><SelectItem value="number">Numérico</SelectItem><SelectItem value="email">Email</SelectItem><SelectItem value="phone">Teléfono</SelectItem><SelectItem value="dni_cif">DNI / CIF</SelectItem><SelectItem value="cups">CUPS</SelectItem></SelectContent></Select></FormItem> )}/>
                                                        <FormField control={form.control} name={`fields.${index}.minLength`} render={({ field }) => (<FormItem><FormLabel className="text-xs">Long. Mínima</FormLabel><FormControl><Input type="number" placeholder="Ej: 9" {...field} value={field.value ?? ''} /></FormControl></FormItem>)} />
                                                        <FormField control={form.control} name={`fields.${index}.maxLength`} render={({ field }) => (<FormItem><FormLabel className="text-xs">Long. Máxima</FormLabel><FormControl><Input type="number" placeholder="Ej: 9" {...field} value={field.value ?? ''} /></FormControl></FormItem>)} />
                                                    </div>
                                                </div>
                                            ))}
                                            <FormField control={form.control} name="fields" render={() => <FormMessage />} />
                                        </div>
                                        <div className="flex justify-end mt-2">
                                            <Button type="button" variant="outline" size="sm" onClick={() => append({ label: "", vicidialField: "", required: false, minLength: undefined, maxLength: undefined })}>
                                                <Plus className="mr-2 h-4 w-4" />Añadir Campo
                                            </Button>
                                        </div>
                                    </FormItem>
                                )}
                            </div>
                            
                            <DialogFooter>
                                <Button type="button" variant="ghost" onClick={() => handleOpenChange(false)}>Cancelar</Button>
                                <Button type="submit">
                                    {isEditing ? <><RefreshCcw className="mr-2 h-4 w-4"/>Actualizar Campaña</> : <><PlusCircle className="mr-2 h-4 w-4"/>Crear Campaña</>}
                                </Button>
                            </DialogFooter>
                        </form>
                    </Form>
                </ScrollArea>
            </DialogContent>
        </Dialog>
    );
}
