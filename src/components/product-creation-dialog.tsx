"use client";

import * as React from "react";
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
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Textarea } from "./ui/textarea";
import { Separator } from "./ui/separator";
import { MultiSelect } from "./ui/multi-select";
import { PlusCircle, Trash2 } from "lucide-react";
import { ScrollArea } from "./ui/scroll-area";
import type { CampaignField } from "@/app/gestion/campanas/page";
import { createProduct } from "@/services/productos";


const existingCampaigns = [
    { value: "camp-1", label: "Campaña Verano Luz y Gas", fields: [{label: 'CUPS Luz'}, {label: 'CUPS Gas'}] },
    { value: "camp-2", label: "Campaña Ahorro Telefonía", fields: [{label: 'Operador Actual'}, {label: 'Permanencia'}] },
    { value: "camp-3", label: "Campaña Pymes Septiembre", fields: [] },
    { value: "camp-4", name: "Venta de Merchandising", fields: [{label: 'Talla'}, {label: 'Color'}]}
];

const customAttributeSchema = z.object({
  key: z.string().min(1, "El nombre del atributo es requerido."),
  value: z.string(),
});

const productSchema = z.object({
  nombre: z.string().min(1, "El nombre del producto es requerido."),
  descripcion: z.string().optional(),
  sku: z.string().min(1, "El SKU es requerido."),
  terminosDeUso: z.string().optional(),
  stockMin: z.preprocess((a) => parseInt(z.string().parse(a || '0'), 10), z.number().min(0)),
  stockMax: z.preprocess((a) => parseInt(z.string().parse(a || '0'), 10), z.number().min(0)),
  precioVenta: z.preprocess(
    (a) => parseFloat(z.string().parse(a || '0')),
    z.number().positive("El precio debe ser un número positivo.")
  ),
  comisionAgente: z.preprocess(
    (a) => parseFloat(z.string().parse(a || '0')),
    z.number().min(0, "La comisión no puede ser negativa.")
  ),
   comisionEmpresa: z.preprocess(
    (a) => parseFloat(z.string().parse(a || '0')),
    z.number().min(0, "La comisión no puede ser negativa.")
  ),
   comisionExterno: z.preprocess(
    (a) => parseFloat(z.string().parse(a || '0')),
    z.number().min(0, "La comisión no puede ser negativa.")
  ),
  campañasAsignadas: z.array(z.string()).optional(),
  customAttributes: z.array(customAttributeSchema).optional(),
});

type ProductFormValues = z.infer<typeof productSchema>;

interface ProductCreationDialogProps {
  children?: React.ReactNode;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ProductCreationDialog({ children, open, onOpenChange }: ProductCreationDialogProps) {
  const { toast } = useToast();
  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      nombre: "",
      descripcion: "",
      sku: "",
      terminosDeUso: "",
      stockMin: 10,
      stockMax: 100,
      precioVenta: 0,
      comisionAgente: 0,
      comisionEmpresa: 0,
      comisionExterno: 0,
      campañasAsignadas: [],
      customAttributes: [],
    },
  });

  const { fields: customAttributeFields, replace: replaceAttributes } = useFieldArray({
    control: form.control,
    name: "customAttributes"
  });
  
  const assignedCampaigns = form.watch("campañasAsignadas");

  React.useEffect(() => {
      if (!assignedCampaigns) {
          replaceAttributes([]);
          return;
      }
      
      const campaignFields = assignedCampaigns.flatMap(campaignId => {
          const campaign = existingCampaigns.find(c => c.value === campaignId);
          return campaign?.fields.map(f => f.label) || [];
      });
      
      const uniqueFields = [...new Set(campaignFields)];
      
      const newAttributes = uniqueFields.map(field => ({ key: field, value: '' }));
      
      replaceAttributes(newAttributes);

  }, [assignedCampaigns, replaceAttributes]);


  const onSubmit = async (data: ProductFormValues) => {
    console.log("Creating product with form data:", data);
    
    // Map form data to product service structure
    const productToCreate = {
        name: data.nombre,
        sku: data.sku,
        price: data.precioVenta,
        companyCommission: data.comisionEmpresa,
        agentCommission: data.comisionAgente,
        externalCommission: data.comisionExterno,
        stockMin: data.stockMin,
        stockMax: data.stockMax,
        termsOfUse: data.terminosDeUso,
        // customAttributes would be handled by the service if needed
    };

    try {
      await createProduct(productToCreate, data.campañasAsignadas || []);
      toast({
        title: "Producto Creado",
        description: `El producto '${data.nombre}' ha sido creado con éxito.`,
      });
      onOpenChange(false);
      form.reset();
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "No se pudo crear el producto.",
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {children && <DialogTrigger asChild>{children}</DialogTrigger>}
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Crear Nuevo Producto / Acuerdo</DialogTitle>
          <DialogDescription>
            Define los parámetros para un nuevo producto, campaña o acuerdo comercial.
          </DialogDescription>
        </DialogHeader>
        <ScrollArea className="max-h-[70vh] pr-6">
            <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
                <h3 className="text-lg font-semibold">Datos Esenciales</h3>
                <FormField control={form.control} name="nombre" render={({ field }) => ( <FormItem><FormLabel>Nombre del Producto</FormLabel><FormControl><Input placeholder="Ej: Fibra Óptica 1GB" {...field} /></FormControl><FormMessage /></FormItem> )}/>
                <FormField control={form.control} name="descripcion" render={({ field }) => ( <FormItem><FormLabel>Texto Descriptivo (Opcional)</FormLabel><FormControl><Textarea placeholder="Describe brevemente el producto o campaña." {...field} /></FormControl><FormMessage /></FormItem> )}/>
                <FormField control={form.control} name="sku" render={({ field }) => ( <FormItem><FormLabel>SKU / Cód. Barras</FormLabel><FormControl><Input placeholder="Ej: FIB-1GB-001" {...field} /></FormControl><FormMessage /></FormItem> )}/>
                <FormField control={form.control} name="terminosDeUso" render={({ field }) => ( <FormItem><FormLabel>Condiciones de Uso (Opcional)</FormLabel><FormControl><Textarea placeholder="Ej: La oferta es válida para nuevos clientes. La permanencia es de 12 meses..." {...field} /></FormControl><FormDescription>Este texto se mostrará en el TPV si el producto es añadido al carrito.</FormDescription><FormMessage /></FormItem> )}/>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField control={form.control} name="stockMin" render={({ field }) => ( <FormItem><FormLabel>Stock Mínimo</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem> )}/>
                    <FormField control={form.control} name="stockMax" render={({ field }) => ( <FormItem><FormLabel>Stock Máximo</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem> )}/>
                </div>

                <Separator className="my-4" />

                <h3 className="text-lg font-semibold">Precios y Comisiones</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField control={form.control} name="precioVenta" render={({ field }) => ( <FormItem><FormLabel>Precio Venta (€)</FormLabel><FormControl><Input type="number" placeholder="99.99" {...field} /></FormControl><FormMessage /></FormItem> )}/>
                    <FormField control={form.control} name="comisionAgente" render={({ field }) => ( <FormItem><FormLabel>Comisión Agente (€)</FormLabel><FormControl><Input type="number" placeholder="25.00" {...field} /></FormControl><FormMessage /></FormItem> )}/>
                    <FormField control={form.control} name="comisionEmpresa" render={({ field }) => ( <FormItem><FormLabel>Comisión Empresa (€)</FormLabel><FormControl><Input type="number" placeholder="10.00" {...field} /></FormControl><FormMessage /></FormItem> )}/>
                    <FormField control={form.control} name="comisionExterno" render={({ field }) => ( <FormItem><FormLabel>Comisión Externo (€)</FormLabel><FormControl><Input type="number" placeholder="30.00" {...field} /></FormControl><FormMessage /></FormItem> )}/>
                </div>
                
                <Separator className="my-4" />
                
                <FormField
                control={form.control}
                name="campañasAsignadas"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Asignar a Campañas</FormLabel>
                    <FormControl>
                        <MultiSelect
                            options={existingCampaigns}
                            selected={field.value || []}
                            onChange={field.onChange}
                            className="w-full"
                            placeholder="Selecciona campañas..."
                        />
                    </FormControl>
                     <FormDescription>Al seleccionar una campaña, se añadirán sus campos requeridos como atributos.</FormDescription>
                    <FormMessage />
                    </FormItem>
                )}
                />
                
                {customAttributeFields.length > 0 && (
                  <>
                    <Separator className="my-4" />
                    <h3 className="text-lg font-semibold">Atributos Requeridos por Campaña</h3>
                    <div className="space-y-2">
                        {customAttributeFields.map((field, index) => (
                            <div key={field.id} className="flex items-center gap-2">
                                <FormField
                                    control={form.control}
                                    name={`customAttributes.${index}.value`}
                                    render={({ field: valueField }) => (
                                        <FormItem className="flex-1">
                                            <FormLabel>{field.key}</FormLabel>
                                            <FormControl><Input placeholder={`Valor para ${field.key}`} {...valueField} /></FormControl>
                                        </FormItem>
                                    )}
                                />
                            </div>
                        ))}
                    </div>
                   </>
                )}


                <DialogFooter className="pt-4 sticky bottom-0 bg-background">
                <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
                    Cancelar
                </Button>
                <Button type="submit">Crear Producto</Button>
                </DialogFooter>
            </form>
            </Form>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
