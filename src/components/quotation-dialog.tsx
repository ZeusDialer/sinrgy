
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
} from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Send, FileText, PlusCircle, Trash2, DollarSign, Percent, Calculator } from "lucide-react";
import { useAuth } from "@/context/auth-context";
import { Table, TableBody, TableCell, TableRow } from "./ui/table";
import { Separator } from "./ui/separator";
import { Label } from "./ui/label";

const lineItemSchema = z.object({
  description: z.string().min(1, "La descripción es requerida."),
  quantity: z.preprocess((a) => parseInt(z.string().parse(a || "1"), 10), z.number().min(1)),
  price: z.preprocess((a) => parseFloat(z.string().parse(a || "0")), z.number().min(0)),
});

const quotationSchema = z.object({
  clientName: z.string().min(1, "El nombre del cliente es requerido."),
  lineItems: z.array(lineItemSchema).min(1, "Debe haber al menos un concepto."),
  taxRate: z.preprocess((a) => parseFloat(z.string().parse(a || "0")), z.number().min(0).max(100)),
  notes: z.string().optional(),
});

type QuotationFormValues = z.infer<typeof quotationSchema>;

interface QuotationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  clientName?: string | null;
}

export function QuotationDialog({ open, onOpenChange, clientName }: QuotationDialogProps) {
    const { toast } = useToast();

    const form = useForm<QuotationFormValues>({
        resolver: zodResolver(quotationSchema),
        defaultValues: {
            clientName: "",
            lineItems: [{ description: "Licencia Synergy - Agente", quantity: 5, price: 25 }],
            taxRate: 21,
            notes: "Este presupuesto tiene una validez de 15 días.",
        },
    });

    React.useEffect(() => {
        if (open) {
            form.reset({
                clientName: clientName || "",
                lineItems: [{ description: "Licencia Synergy - Agente", quantity: 5, price: 25 }],
                taxRate: 21,
                notes: "Este presupuesto tiene una validez de 15 días.",
            });
        }
    }, [open, clientName, form]);
    
    const { fields, append, remove } = useFieldArray({
        control: form.control,
        name: "lineItems"
    });

    const watchedLineItems = form.watch("lineItems");
    const watchedTaxRate = form.watch("taxRate");

    const subtotal = React.useMemo(() => 
        watchedLineItems.reduce((acc, item) => acc + (item.quantity * item.price), 0)
    , [watchedLineItems]);

    const taxAmount = subtotal * (watchedTaxRate / 100);
    const totalAmount = subtotal + taxAmount;

    const handleSendQuotation = (data: QuotationFormValues) => {
        console.log("Sending quotation:", { ...data, subtotal, taxAmount, totalAmount });
        toast({
            title: "Presupuesto Enviado",
            description: `El presupuesto ha sido enviado a ${data.clientName}.`,
        });
        onOpenChange(false);
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-3xl">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2"><FileText /> Nuevo Presupuesto</DialogTitle>
                    <DialogDescription>
                        Crea y envía un presupuesto detallado a tu lead.
                    </DialogDescription>
                </DialogHeader>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(handleSendQuotation)} className="space-y-4 py-4">
                        <FormField control={form.control} name="clientName" render={({ field }) => ( <FormItem><FormLabel>Nombre del Cliente o Empresa</FormLabel><FormControl><Input placeholder="Ej: Tech Solutions S.L." {...field} /></FormControl><FormMessage /></FormItem> )}/>

                        <div className="space-y-2">
                            <Label>Conceptos del Presupuesto</Label>
                            <div className="border rounded-md">
                                <Table>
                                    <TableBody>
                                        {fields.map((field, index) => (
                                            <TableRow key={field.id}>
                                                <TableCell className="p-2"><FormField control={form.control} name={`lineItems.${index}.description`} render={({ field }) => <Input placeholder="Descripción" {...field} />}/></TableCell>
                                                <TableCell className="w-24 p-2"><FormField control={form.control} name={`lineItems.${index}.quantity`} render={({ field }) => <Input type="number" {...field} />}/></TableCell>
                                                <TableCell className="w-32 p-2"><FormField control={form.control} name={`lineItems.${index}.price`} render={({ field }) => <Input type="number" {...field} />}/></TableCell>
                                                <TableCell className="w-12 p-2"><Button type="button" variant="ghost" size="icon" onClick={() => remove(index)}><Trash2 className="h-4 w-4 text-destructive"/></Button></TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </div>
                            <Button type="button" variant="outline" size="sm" onClick={() => append({ description: "", quantity: 1, price: 0 })}><PlusCircle className="mr-2 h-4 w-4"/> Añadir Concepto</Button>
                        </div>

                         <div className="flex justify-end pt-4">
                            <div className="w-full max-w-xs space-y-2">
                                <div className="flex justify-between"><span>Subtotal:</span> <span>{subtotal.toFixed(2)} €</span></div>
                                <div className="flex justify-between items-center">
                                    <FormField control={form.control} name="taxRate" render={({ field }) => ( 
                                        <div className="flex items-center gap-2">
                                            <Label>Impuestos (%):</Label>
                                            <Input type="number" className="w-20 h-8" {...field}/>
                                        </div>
                                    )}/>
                                    <span>{taxAmount.toFixed(2)} €</span>
                                </div>
                                <Separator/>
                                <div className="flex justify-between font-bold text-lg"><span>Total:</span> <span>{totalAmount.toFixed(2)} €</span></div>
                            </div>
                        </div>

                        <FormField control={form.control} name="notes" render={({ field }) => ( <FormItem><FormLabel>Notas Adicionales</FormLabel><FormControl><Textarea placeholder="Condiciones de pago, validez de la oferta, etc." {...field} /></FormControl><FormMessage /></FormItem> )}/>

                        <DialogFooter className="pt-4">
                            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Cancelar</Button>
                            <Button type="submit">
                                <Send className="mr-2 h-4 w-4" />
                                Guardar y Enviar Presupuesto
                            </Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    );
}
