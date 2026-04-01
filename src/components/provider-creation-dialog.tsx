
"use client";

import { useForm } from "react-hook-form";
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
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Textarea } from "./ui/textarea";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "./ui/select";
import { MultiSelectFilter } from "./ui/multi-select-filter";
import type { Campaign } from "@/app/gestion/proveedores/page";

const providerSchema = z.object({
  name: z.string().min(1, "El nombre/razón social es requerido."),
  cif: z.string().min(9, "El CIF/NIF debe tener al menos 9 caracteres.").max(15, "El CIF/NIF no puede tener más de 15 caracteres."),
  type: z.enum(["synergy", "crm"], { required_error: "Debes seleccionar un tipo de proveedor."}),
  address: z.string().min(1, "La dirección es requerida."),
  email: z.string().email("El formato del email no es válido."),
  phone: z.string().optional(),
  fiscalNotes: z.string().optional().describe("Notas fiscales importantes, como exenciones de IVA o regímenes especiales."),
  assignedCampaigns: z.array(z.string()).optional(),
});

type ProviderFormValues = z.infer<typeof providerSchema>;

interface ProviderCreationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onProviderCreated: (provider: ProviderFormValues) => void;
  initialData?: any | null; // Allow flexible initial data
  campaigns: Campaign[]; // Pass all campaigns
}

export function ProviderCreationDialog({ open, onOpenChange, onProviderCreated, initialData, campaigns }: ProviderCreationDialogProps) {
  const { toast } = useToast();
  const form = useForm<ProviderFormValues>({
    resolver: zodResolver(providerSchema),
    defaultValues: initialData ? {
        ...initialData,
        assignedCampaigns: campaigns.filter(c => c.providerId === initialData.id).map(c => c.id),
    } : {
      name: "",
      cif: "",
      type: "synergy",
      address: "",
      email: "",
      phone: "",
      fiscalNotes: "",
      assignedCampaigns: [],
    },
  });

  const onSubmit = (data: ProviderFormValues) => {
    onProviderCreated(data);
    toast({
      title: initialData ? "Proveedor Actualizado" : "Proveedor Creado",
      description: `El proveedor '${data.name}' ha sido guardado con éxito.`,
    });
    onOpenChange(false);
    form.reset();
  };
  
  const campaignOptions = (campaigns || []).map(c => ({ value: c.id, label: c.name }));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>{initialData ? "Editar Proveedor" : "Crear Nuevo Proveedor"}</DialogTitle>
          <DialogDescription>
            Rellena los datos fiscales del proveedor. Esta información se usará para la facturación y liquidaciones.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4 py-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <FormField control={form.control} name="name" render={({ field }) => ( <FormItem><FormLabel>Nombre o Razón Social</FormLabel><FormControl><Input placeholder="Ej: Servicios Integrales S.L." {...field} /></FormControl><FormMessage /></FormItem> )}/>
                 <FormField control={form.control} name="cif" render={({ field }) => ( <FormItem><FormLabel>CIF / NIF</FormLabel><FormControl><Input placeholder="B12345678" {...field} /></FormControl><FormMessage /></FormItem> )}/>
            </div>
             <FormField
                control={form.control}
                name="type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tipo de Proveedor</FormLabel>
                     <Select onValueChange={field.onChange} defaultValue={field.value}>
                       <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecciona un tipo..." />
                        </SelectTrigger>
                      </FormControl>
                       <SelectContent>
                          <SelectItem value="synergy">Proveedor Synergy (Partner)</SelectItem>
                          <SelectItem value="crm">Proveedor CRM Externo (Cliente Final)</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
             <FormField control={form.control} name="address" render={({ field }) => ( <FormItem><FormLabel>Dirección Fiscal</FormLabel><FormControl><Textarea placeholder="C/ Falsa 123, 28080 Madrid, España" {...field} /></FormControl><FormMessage /></FormItem> )}/>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               <FormField control={form.control} name="email" render={({ field }) => ( <FormItem><FormLabel>Email de Contacto</FormLabel><FormControl><Input type="email" placeholder="facturacion@proveedor.com" {...field} /></FormControl><FormMessage /></FormItem> )}/>
               <FormField control={form.control} name="phone" render={({ field }) => ( <FormItem><FormLabel>Teléfono (Opcional)</FormLabel><FormControl><Input placeholder="+34 912 345 678" {...field} /></FormControl><FormMessage /></FormItem> )}/>
            </div>
             <FormField control={form.control} name="fiscalNotes" render={({ field }) => ( <FormItem><FormLabel>Notas Fiscales (Opcional)</FormLabel><FormControl><Textarea placeholder="Ej: Exento de IVA por operación intracomunitaria, o requiere retención del 19%." {...field} /></FormControl><FormMessage /></FormItem> )}/>

            <FormField
              control={form.control}
              name="assignedCampaigns"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Campañas Asignadas</FormLabel>
                   <MultiSelectFilter
                      options={campaignOptions}
                      selected={field.value || []}
                      onChange={field.onChange}
                      placeholder="Seleccionar campañas..."
                  />
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter className="pt-4">
              <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Cancelar</Button>
              <Button type="submit">{initialData ? "Guardar Cambios" : "Guardar Proveedor"}</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
