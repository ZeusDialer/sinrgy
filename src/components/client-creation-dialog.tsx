
"use client";

import * as React from "react";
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { PlusCircle } from "lucide-react";


const clientSchema = z.object({
  name: z.string().min(1, "El nombre de la empresa es requerido."),
  cif: z.string().min(9, "El CIF/NIF debe tener al menos 9 caracteres."),
  address: z.string().min(1, "La dirección fiscal es requerida."),
  contactPerson: z.string().min(1, "La persona de contacto es requerida."),
  email: z.string().email("El formato del email no es válido."),
  plan: z.enum(['Pro Mensual', 'Business Mensual', 'Pro Anual'], { required_error: "Debes seleccionar un plan."}),
});

type ClientFormValues = z.infer<typeof clientSchema>;


interface ClientCreationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onClientCreated: (client: any) => void;
}

export function ClientCreationDialog({ open, onOpenChange, onClientCreated }: ClientCreationDialogProps) {
  const { toast } = useToast();
  
  const form = useForm<ClientFormValues>({
    resolver: zodResolver(clientSchema),
    defaultValues: {
      name: "",
      cif: "",
      address: "",
      contactPerson: "",
      email: "",
      plan: "Pro Mensual"
    },
  });
  
  React.useEffect(() => {
    if (!open) {
      form.reset();
    }
  }, [open, form]);

  const onSubmit = (data: ClientFormValues) => {
    onClientCreated(data);
    toast({
      title: "Cliente Creado",
      description: `El cliente '${data.name}' ha sido registrado en la plataforma.`,
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Añadir Nuevo Cliente (Tenant)</DialogTitle>
          <DialogDescription>
            Rellena los datos fiscales y de contacto para dar de alta un nuevo cliente en la plataforma.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
              <FormField control={form.control} name="name" render={({ field }) => ( <FormItem><FormLabel>Nombre de la Empresa</FormLabel><FormControl><Input placeholder="Ej: Call Center Soluciones S.L." {...field} /></FormControl><FormMessage /></FormItem> )}/>
               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField control={form.control} name="cif" render={({ field }) => ( <FormItem><FormLabel>CIF / NIF</FormLabel><FormControl><Input placeholder="B12345678" {...field} /></FormControl><FormMessage /></FormItem> )}/>
                    <FormField control={form.control} name="contactPerson" render={({ field }) => ( <FormItem><FormLabel>Persona de Contacto</FormLabel><FormControl><Input placeholder="Ana García" {...field} /></FormControl><FormMessage /></FormItem> )}/>
               </div>
              <FormField control={form.control} name="address" render={({ field }) => ( <FormItem><FormLabel>Dirección Fiscal</FormLabel><FormControl><Input placeholder="C/ Principal 123, Madrid" {...field} /></FormControl><FormMessage /></FormItem> )}/>
              <FormField control={form.control} name="email" render={({ field }) => ( <FormItem><FormLabel>Email de Contacto Principal</FormLabel><FormControl><Input type="email" placeholder="contacto@empresa.com" {...field} /></FormControl><FormMessage /></FormItem> )}/>
              <FormField
              control={form.control}
              name="plan"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Plan de Suscripción</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                            <SelectTrigger>
                                <SelectValue placeholder="Selecciona un plan..." />
                            </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                            <SelectItem value="Pro Mensual">Pro Mensual</SelectItem>
                            <SelectItem value="Business Mensual">Business Mensual</SelectItem>
                             <SelectItem value="Pro Anual">Pro Anual</SelectItem>
                        </SelectContent>
                    </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter className="pt-4">
              <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
                Cancelar
              </Button>
              <Button type="submit">
                <PlusCircle className="mr-2 h-4 w-4"/>
                Crear Cliente
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
