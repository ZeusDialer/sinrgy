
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
import { PlusCircle } from "lucide-react";

const leadSchema = z.object({
  name: z.string().min(1, "El nombre del contacto es requerido."),
  company: z.string().min(1, "El nombre de la empresa es requerido."),
  value: z.preprocess((a) => parseFloat(z.string().parse(a || "0")), z.number().min(0, "El valor debe ser un número positivo.")),
});

type LeadFormValues = z.infer<typeof leadSchema>;

interface LeadCreationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onLeadCreated: (data: LeadFormValues) => void;
}

export function LeadCreationDialog({ open, onOpenChange, onLeadCreated }: LeadCreationDialogProps) {
  const form = useForm<LeadFormValues>({
    resolver: zodResolver(leadSchema),
    defaultValues: { name: "", company: "", value: 0 },
  });

  const onSubmit = (data: LeadFormValues) => {
    onLeadCreated(data);
    onOpenChange(false);
    form.reset();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Añadir Nuevo Lead Manualmente</DialogTitle>
          <DialogDescription>
            Introduce los datos del nuevo lead que ha entrado por un canal externo (email, WhatsApp, etc.).
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nombre del Contacto</FormLabel>
                  <FormControl><Input placeholder="Ej: Laura Martín" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="company"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Empresa</FormLabel>
                  <FormControl><Input placeholder="Ej: Tech Solutions S.L." {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="value"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Valor Estimado del Lead (€)</FormLabel>
                  <FormControl><Input type="number" step="100" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter className="pt-4">
              <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
                Cancelar
              </Button>
              <Button type="submit">
                <PlusCircle className="mr-2 h-4 w-4" />
                Añadir al Pipeline
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
