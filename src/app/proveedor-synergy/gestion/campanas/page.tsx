
"use client";

import { useState, useEffect } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { PlusCircle, Edit, Trash2, ArrowRight, Zap, Phone, Banknote, Shield, Map, X, Plus, RefreshCcw } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Tour, TourStep } from "@/components/ui/tour";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Textarea } from "@/components/ui/textarea";
import { validateIBAN } from "@/lib/ibanValidator";
import { MultiSelectFilter } from "@/components/ui/multi-select-filter";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";


// Schemas y tipos
const zeusFields = [
    "lead_id", "vendor_lead_code", "list_id", "gmt_offset_now", "phone_code", "phone_number",
    "title", "first_name", "middle_initial", "last_name", "address1", "address2", "address3",
    "city", "state", "province", "postal_code", "country_code", "gender", "date_of_birth",
    "alt_phone", "email", "security_phrase", "comments", "status", "rank", "owner"
].sort();

// Mock master users
const masterUsers = [
    { value: "master-1", label: "Master User" },
    { value: "master-2", label: "Admin General" },
]

export type CampaignField = {
    label: string;
    vicidialField?: string;
    required: boolean;
    validationType?: string;
    minLength?: number;
    maxLength?: number;
}

export type CampaignType = 'Energía' | 'Telefonía' | 'Cobranzas' | 'Genérica';

export type Campaign = {
    id: string;
    name: string;
    type: CampaignType;
    fields: CampaignField[];
    status: string;
    accountNumber?: string;
    assignedMasters: string[];
    inMarketplace: boolean;
}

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
  accountNumber: z.string().optional().refine(iban => !iban || validateIBAN(iban), {
    message: "El IBAN no es válido",
  }),
  assignedMasters: z.array(z.string()).optional().default([]),
  fields: z.array(campaignFieldSchema).min(1, "Debes añadir al menos un campo."),
  inMarketplace: z.boolean().default(true),
});

export type CampaignFormValues = z.infer<typeof campaignSchema>;


const campaignTemplates: Record<CampaignType, { label: string; vicidialField?: string, required: boolean, validationType?: string, minLength?: number, maxLength?: number }[]> = {
    'Genérica': [ { label: "Nombre Cliente", vicidialField: "first_name", required: true }, { label: "Apellidos", vicidialField: "last_name", required: true }, { label: "Teléfono", vicidialField: "phone_number", required: true, validationType: 'phone' }, { label: "Email", vicidialField: "email", required: false, validationType: 'email' } ],
    'Energía': [ { label: 'Nombre Titular', vicidialField: 'first_name', required: true }, { label: 'Apellidos Titular', vicidialField: 'last_name', required: true }, { label: 'DNI/CIF', vicidialField: 'vendor_lead_code', required: true, validationType: 'dni_cif', minLength: 9, maxLength: 9 }, { label: 'Teléfono', vicidialField: 'phone_number', required: true, validationType: 'phone', minLength: 9, maxLength: 12 }, { label: 'Email', vicidialField: 'email', required: true, validationType: 'email' }, { label: 'Dirección Suministro', vicidialField: 'address1', required: true }, { label: 'Código Postal', vicidialField: 'postal_code', required: true, validationType: 'number', minLength: 5, maxLength: 5 }, { label: 'CUPS Luz', required: true, validationType: 'cups', minLength: 20, maxLength: 22 }, { label: 'CUPS Gas', required: false, validationType: 'cups', minLength: 20, maxLength: 22 }, { label: 'Peaje', required: false }, { label: 'Compañía Actual', required: false }, ],
    'Telefonía': [ { label: 'Nombre Titular', vicidialField: 'first_name', required: true }, { label: 'DNI/CIF', vicidialField: 'vendor_lead_code', required: true, validationType: 'dni_cif', minLength: 9, maxLength: 9 }, { label: 'Teléfono de Contacto', vicidialField: 'phone_number', required: true, validationType: 'phone', minLength: 9, maxLength: 12 }, { label: 'Email', vicidialField: 'email', required: true, validationType: 'email' }, { label: 'Dirección Instalación', vicidialField: 'address1', required: true }, { label: 'Operador Actual', required: false }, { label: 'Permanencia (meses)', required: false, validationType: 'number' }, { label: 'Número a portar', required: true, validationType: 'phone', minLength: 9, maxLength: 9 }, ],
    'Cobranzas': [ { label: 'Nombre Deudor', vicidialField: 'first_name', required: true }, { label: 'DNI/CIF', vicidialField: 'vendor_lead_code', required: true, validationType: 'dni_cif' }, { label: 'Nº Expediente', vicidialField: 'lead_id', required: true }, { label: 'Teléfono', vicidialField: 'phone_number', required: true, validationType: 'phone' }, { label: 'Deuda Total', vicidialField: 'comments', required: true, validationType: 'number' }, ],
};


const initialCampaigns: Campaign[] = [
    { id: 'camp-1', name: 'Campaña Verano Luz y Gas', type: 'Energía', assignedMasters: ['master-1'], fields: [ { label: 'Nombre Cliente', vicidialField: 'first_name', required: true }, { label: 'DNI/CIF', vicidialField: 'vendor_lead_code', required: true, validationType: 'dni_cif', minLength: 9, maxLength: 9 }, { label: 'CUPS Luz', required: true, validationType: 'cups', minLength: 20, maxLength: 22 }, { label: 'CUPS Gas', required: false, validationType: 'cups', minLength: 20, maxLength: 22 }, { label: 'Email', vicidialField: 'email', required: true, validationType: 'email' } ], status: 'Activa', inMarketplace: true },
    { id: 'camp-2', name: 'Campaña Ahorro Telefonía', type: 'Telefonía', assignedMasters: ['master-1', 'master-2'], fields: [ { label: 'Nombre Cliente', vicidialField: 'first_name', required: true }, { label: 'Teléfono Contacto', vicidialField: 'phone_number', required: true, validationType: 'phone', minLength: 9, maxLength: 12 }, { label: 'Operador Actual', required: false }, { label: 'Permanencia', required: false, validationType: 'number' } ], status: 'Activa', inMarketplace: true },
    { id: 'camp-3', name: 'Campaña Pymes Septiembre', type: 'Genérica', assignedMasters: [], fields: [ { label: 'Razón Social', vicidialField: 'last_name', required: true }, { label: 'CIF', vicidialField: 'vendor_lead_code', required: true }, { label: 'Email', vicidialField: 'email', required: true, validationType: 'email' }, { label: 'Persona de Contacto', vicidialField: 'alt_phone', required: false } ], status: 'Borrador', inMarketplace: false },
];

const defaultValues: CampaignFormValues = {
  name: "",
  type: "Genérica" as CampaignType,
  accountNumber: "",
  assignedMasters: [],
  fields: campaignTemplates['Genérica'],
  inMarketplace: true,
};


export default function GestionCampanasPage() {
  const router = useRouter();
  const [isTourOpen, setIsTourOpen] = useState(false);
  const [campaigns, setCampaigns] = useState(initialCampaigns);
  const [editingCampaign, setEditingCampaign] = useState<Campaign | null>(null);

  const form = useForm<CampaignFormValues>({
    resolver: zodResolver(campaignSchema),
    defaultValues: defaultValues,
  });

  const { fields, append, remove, replace } = useFieldArray({
    control: form.control,
    name: "fields"
  });

  const campaignType = form.watch("type");
  const isEditing = !!editingCampaign;

  useEffect(() => {
    const shouldStart = sessionStorage.getItem('startCampaignsTour');
    if (shouldStart === 'true') {
        setIsTourOpen(true);
        sessionStorage.removeItem('startCampaignsTour');
    }
  }, []);

  useEffect(() => {
    if (editingCampaign) {
      form.reset({
        name: editingCampaign.name,
        type: editingCampaign.type,
        accountNumber: editingCampaign.accountNumber || "",
        fields: editingCampaign.fields,
        assignedMasters: editingCampaign.assignedMasters,
        inMarketplace: editingCampaign.inMarketplace,
      });
    } else {
      const template = campaignTemplates[campaignType] || [];
      form.reset({ ...defaultValues, type: campaignType, fields: template });
    }
  }, [editingCampaign, campaignType, form]);


  const onSubmit = (data: CampaignFormValues) => {
    if (isEditing && editingCampaign) {
        setCampaigns(prev => prev.map(c => c.id === editingCampaign.id ? { ...c, ...data, status: c.status } : c));
        setEditingCampaign(null);
    } else {
        const newCampaign: Campaign = {
            ...data,
            id: `camp-${Date.now()}`,
            status: 'Borrador',
        };
        setCampaigns(prev => [...prev, newCampaign]);
    }
    form.reset(defaultValues);
  };
  
  const handleEdit = (campaign: Campaign) => {
    setEditingCampaign(campaign);
    const formElement = document.getElementById("campaign-creation-form");
    formElement?.scrollIntoView({ behavior: 'smooth' });
  };
  
  const handleCancelEdit = () => {
    setEditingCampaign(null);
    form.reset(defaultValues);
  }

  const handleDelete = (campaignId: string) => {
    setCampaigns(prev => prev.filter(c => c.id !== campaignId));
    if (editingCampaign?.id === campaignId) {
        handleCancelEdit();
    }
  };
  
  const onTourStepChange = (stepIndex: number) => {
    if (stepIndex === tourSteps.length - 1 && isTourOpen) {
      setTimeout(() => {
        if (confirm("El tour de Campañas ha finalizado. ¿Quieres continuar con el tour de Gestión de Equipos?")) {
            sessionStorage.setItem('startTeamsTour', 'true');
            router.push('/gestion/equipos');
        }
      }, 500);
    }
  };
  
  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'Activa': return 'default';
      case 'Borrador': return 'secondary';
      case 'Archivada': return 'outline';
      default: return 'default';
    }
  }
  
  const getTypeIcon = (type: CampaignType) => {
      switch (type) {
          case 'Energía': return <Zap className="h-4 w-4" />;
          case 'Telefonía': return <Phone className="h-4 w-4" />;
          case 'Cobranzas': return <Banknote className="h-4 w-4" />;
          default: return <Shield className="h-4 w-4" />;
      }
  }
  
  const tourSteps: TourStep[] = [
    { selector: '#campaign-title', title: 'Gestión de Campañas', content: 'Esta es la sección central para definir las plantillas de venta. Cada "campaña" es un formulario que tus agentes usarán para registrar una venta.' },
    { selector: '#campaign-creation-form', title: 'Crear Nueva Campaña', content: 'Usa este formulario para crear una nueva campaña. Define el nombre, el tipo y los campos que necesitarán tus agentes.' },
    { selector: '#campaign-fields-section', title: 'Mapeo de Datos con Zeus', content: 'Esta es la parte clave. En la columna de la izquierda, defines el nombre del campo que verá tu agente. En la de la derecha, seleccionas de qué campo de la ficha de Zeus se autocompletará el dato. Si no se mapea, el agente tendrá que introducirlo manualmente.', placement: 'bottom', },
    { selector: '#campaign-table', title: 'Listado de Campañas', content: 'Una vez creada, tu campaña aparecerá aquí. Podrás ver su estado (Borrador, Activa, Archivada) y los campos que has configurado. El siguiente paso del tour es la gestión de equipos.', placement: 'top', },
  ];

  return (
    <TooltipProvider>
      <div className="flex flex-1 flex-col p-4 md:p-8 space-y-8">
        <div className="flex items-center justify-between">
          <div id="campaign-title">
              <h1 className="text-3xl font-bold">Gestión de Campañas</h1>
              <p className="text-muted-foreground">
                  Crea y configura las plantillas de datos para las ventas de cada campaña.
              </p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={() => setIsTourOpen(true)}>
                <Map className="mr-2 h-4 w-4" />
                Hacer un Tour
            </Button>
          </div>
        </div>

        <Card id="campaign-table">
          <CardHeader>
            <CardTitle>Listado de Campañas</CardTitle>
            <CardDescription>Estas son las plantillas de venta que los comerciales pueden utilizar.</CardDescription>
          </CardHeader>
          <CardContent>
             <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Nombre de la Campaña</TableHead>
                        <TableHead>Tipo</TableHead>
                        <TableHead>Admins Asignados</TableHead>
                        <TableHead>Campos y Mapeo (Formulario → Zeus)</TableHead>
                        <TableHead>Estado</TableHead>
                        <TableHead>Marketplace</TableHead>
                        <TableHead className="text-right">Acciones</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {campaigns.map((campaign) => (
                        <TableRow key={campaign.id} className={editingCampaign?.id === campaign.id ? 'bg-accent' : ''}>
                            <TableCell className="font-medium">{campaign.name}</TableCell>
                            <TableCell><Badge variant="outline" className="flex items-center gap-2">{getTypeIcon(campaign.type)}<span>{campaign.type}</span></Badge></TableCell>
                            <TableCell>
                                <div className="flex -space-x-2">
                                {campaign.assignedMasters.length > 0 ? campaign.assignedMasters.map(masterId => {
                                    const master = masterUsers.find(m => m.value === masterId);
                                    return (
                                        <Tooltip key={masterId}>
                                            <TooltipTrigger>
                                                <Avatar className="h-8 w-8 border-2 border-background">
                                                    <AvatarFallback>{master?.label.charAt(0)}</AvatarFallback>
                                                </Avatar>
                                            </TooltipTrigger>
                                            <TooltipContent>{master?.label}</TooltipContent>
                                        </Tooltip>
                                    )
                                }) : <span className="text-xs text-muted-foreground italic">N/A</span>}
                                </div>
                            </TableCell>
                            <TableCell className="max-w-sm"><div className="flex flex-col gap-1">{campaign.fields.map(field => (<div key={field.label} className="flex items-center text-xs"><Badge variant={field.required ? "destructive" : "outline"} className="font-mono">{field.label}</Badge>{field.vicidialField && <><ArrowRight className="h-3 w-3 mx-1 text-muted-foreground"/><Badge variant="secondary" className="font-mono">{field.vicidialField}</Badge></>}</div>))}</div></TableCell>
                            <TableCell><Badge variant={getStatusVariant(campaign.status) as any}>{campaign.status}</Badge></TableCell>
                            <TableCell><Badge variant={campaign.inMarketplace ? 'default' : 'outline'}>{campaign.inMarketplace ? "Pública" : "Privada"}</Badge></TableCell>
                            <TableCell className="text-right">
                                <Button variant="ghost" size="icon" onClick={() => handleEdit(campaign)}><Edit className="h-4 w-4" /></Button>
                                <Button variant="ghost" size="icon" className="text-destructive" onClick={() => handleDelete(campaign.id)}><Trash2 className="h-4 w-4" /></Button>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card id="campaign-creation-form">
            <CardHeader>
                <CardTitle>{isEditing ? `Editando Campaña: "${editingCampaign.name}"` : 'Crear Nueva Campaña'}</CardTitle>
                <CardDescription>{isEditing ? 'Modifica los datos de la campaña y haz clic en "Actualizar Campaña".' : 'Rellena este formulario para añadir una nueva campaña al sistema.'}</CardDescription>
            </CardHeader>
            <CardContent>
                 <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                        <div className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-4">
                                     <FormField control={form.control} name="name" render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Nombre de la Campaña</FormLabel>
                                            <FormControl><Input placeholder="Ej: Campaña Especial Fibra Óptica" {...field} /></FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )} />
                                     <FormField control={form.control} name="type" render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Tipo de Campaña</FormLabel>
                                            <Select onValueChange={field.onChange} value={field.value}>
                                                <FormControl><SelectTrigger><SelectValue placeholder="Selecciona un tipo..." /></SelectTrigger></FormControl>
                                                <SelectContent>
                                                    <SelectItem value="Genérica">Genérica</SelectItem>
                                                    <SelectItem value="Energía">Energía</SelectItem>
                                                    <SelectItem value="Telefonía">Telefonía</SelectItem>
                                                    <SelectItem value="Cobranzas">Cobranzas</SelectItem>
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )} />
                                </div>
                                <div className="space-y-4">
                                    <FormField
                                    control={form.control}
                                    name="accountNumber"
                                    render={({ field }) => (
                                        <FormItem>
                                        <FormLabel>IBAN de la cuenta bancaria (Opcional)</FormLabel>
                                        <FormControl>
                                            <Input placeholder="ES91 2100 0418 4502 0005 1332" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                        </FormItem>
                                    )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="assignedMasters"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Asignar a Administradores (para recibir ventas)</FormLabel>
                                                <MultiSelectFilter
                                                    options={masterUsers}
                                                    selected={field.value ?? []}
                                                    onChange={field.onChange}
                                                    placeholder="Selecciona admins..."
                                                />
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </div>
                            </div>
                             <FormField
                                control={form.control}
                                name="inMarketplace"
                                render={({ field }) => (
                                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                                        <div className="space-y-0.5">
                                            <FormLabel className="text-base">Publicar en el Marketplace</FormLabel>
                                            <FormDescription>
                                                Si se activa, otros partners podrán ver y solicitar esta campaña.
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
                            
                            <FormItem id="campaign-fields-section">
                                <FormLabel>Campos del Formulario (Plantilla de {campaignType})</FormLabel>
                                <div className="p-3 border rounded-lg space-y-3">
                                    {fields.map((field, index) => (
                                        <div key={field.id} className="p-4 rounded-md border bg-muted/30 space-y-4">
                                            <div className="flex items-start gap-3">
                                                <div className="flex-1 grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                                                    <FormField control={form.control} name={`fields.${index}.label`} render={({ field }) => (
                                                        <FormItem>
                                                            <FormLabel className="text-xs text-muted-foreground">Nombre en Formulario</FormLabel>
                                                            <FormControl><Input placeholder="Ej: Nombre Cliente" {...field} /></FormControl>
                                                        </FormItem>
                                                    )} />
                                                    <ArrowRight className="h-4 w-4 mt-6 text-muted-foreground" />
                                                    <FormField control={form.control} name={`fields.${index}.vicidialField`} render={({ field }) => (
                                                        <FormItem>
                                                            <FormLabel className="text-xs text-muted-foreground">Campo de Origen en Zeus</FormLabel>
                                                            <Select onValueChange={field.onChange} value={field.value || "none"}>
                                                                <FormControl><SelectTrigger><SelectValue placeholder="Seleccionar campo de Zeus..." /></SelectTrigger></FormControl>
                                                                <SelectContent>
                                                                    <ScrollArea className="h-48">
                                                                        <SelectItem value="none">-- No Mapear --</SelectItem>
                                                                        {zeusFields.map(vf => <SelectItem key={vf} value={vf}>{vf}</SelectItem>)}
                                                                    </ScrollArea>
                                                                </SelectContent>
                                                            </Select>
                                                        </FormItem>
                                                    )} />
                                                </div>
                                                <div className="flex flex-col items-center gap-2 pt-1.5">
                                                    <Label className="text-xs text-muted-foreground">Requerido</Label>
                                                    <FormField control={form.control} name={`fields.${index}.required`} render={({ field: switchField }) => (
                                                        <FormItem>
                                                            <FormControl><Switch checked={switchField.value} onCheckedChange={switchField.onChange} /></FormControl>
                                                        </FormItem>
                                                    )} />
                                                </div>
                                                <Button type="button" variant="ghost" size="icon" onClick={() => remove(index)}><X className="h-4 w-4" /></Button>
                                            </div>
                                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                                <FormField control={form.control} name={`fields.${index}.validationType`} render={({ field: selectField }) => (
                                                    <FormItem><FormLabel className="text-xs">Validación</FormLabel>
                                                        <Select onValueChange={selectField.onChange} value={selectField.value || 'none'}>
                                                            <FormControl><SelectTrigger><SelectValue placeholder="Ninguna" /></SelectTrigger></FormControl>
                                                            <SelectContent>
                                                                <SelectItem value="none">Ninguna</SelectItem>
                                                                <SelectItem value="text">Texto</SelectItem>
                                                                <SelectItem value="number">Numérico</SelectItem>
                                                                <SelectItem value="email">Email</SelectItem>
                                                                <SelectItem value="phone">Teléfono</SelectItem>
                                                                <SelectItem value="dni_cif">DNI / CIF</SelectItem>
                                                                <SelectItem value="cups">CUPS</SelectItem>
                                                            </SelectContent>
                                                        </Select>
                                                    </FormItem>
                                                )} />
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
                        </div>
                        <div className="flex justify-end gap-2">
                            {isEditing && (
                                <Button type="button" variant="outline" onClick={handleCancelEdit}>Cancelar Edición</Button>
                            )}
                            <Button type="submit">
                                {isEditing ? <><RefreshCcw className="mr-2 h-4 w-4"/>Actualizar Campaña</> : <><PlusCircle className="mr-2 h-4 w-4"/>Crear Campaña</>}
                            </Button>
                        </div>
                    </form>
                </Form>
            </CardContent>
        </Card>
      </div>
      
      <Tour 
        steps={tourSteps} 
        isOpen={isTourOpen} 
        onOpenChange={setIsTourOpen} 
        onStepChange={onTourStepChange}
      />
    </TooltipProvider>
  );
}
