
"use client";

import * as React from "react";
import { format } from "date-fns";
import { PlusCircle, Trash2, Filter, FileText as InvoiceIcon } from "lucide-react";
import { useForm, useFieldArray, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

import { cn } from "@/lib/utils";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ProviderCreationDialog } from "@/components/provider-creation-dialog";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Separator } from "@/components/ui/separator";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { Badge } from "@/components/ui/badge";
import type { Campaign } from "@/app/gestion/proveedores/page";


// --- MOCK DATA ---
const initialProviders = [
    { id: 'prov-001', name: 'Agencia de Marketing Digital SL' },
    { id: 'prov-002', name: 'Consultoría Tecnológica PRO' },
    { id: 'prov-003', name: 'Servicios de Limpieza Integral' },
];

const taxConfigurations = [
    { name: "IVA (21%)", rate: 21, type: 'add' },
    { name: "IRPF (-15%)", rate: 15, type: 'subtract' },
    { name: "IVA Exento (0%)", rate: 0, type: 'add' },
    { name: "IVA Reducido (10%)", rate: 10, type: 'add' },
];

const initialInvoices = [
    { id: 'fact-01', providerName: 'Agencia de Marketing Digital SL', date: '2024-08-10', baseAmount: 1239.67, taxAmount: 260.33, totalAmount: 1500.00, status: 'Pagada' },
    { id: 'fact-02', providerName: 'Consultoría Tecnológica PRO', date: '2024-08-15', baseAmount: 4200.50, taxAmount: 882.11, totalAmount: 5082.61, status: 'Pendiente' },
];

const mockCampaigns: Campaign[] = [];
// --- END MOCK DATA ---

const lineItemSchema = z.object({
  description: z.string().min(1, "La descripción es requerida."),
  quantity: z.preprocess((a) => parseFloat(z.string().parse(a || '0')), z.number().min(0)),
  unitPrice: z.preprocess((a) => parseFloat(z.string().parse(a || '0')), z.number().min(0)),
});

const appliedTaxSchema = z.object({
    name: z.string(),
    rate: z.number(),
    type: z.enum(['add', 'subtract']),
});

const invoiceSchema = z.object({
  providerId: z.string().min(1, "Debes seleccionar un proveedor."),
  lineItems: z.array(lineItemSchema).min(1, "La factura debe tener al menos una línea."),
  appliedTaxes: z.array(appliedTaxSchema).optional(),
});

type InvoiceFormValues = z.infer<typeof invoiceSchema>;

export default function FacturacionPage() {
    const { toast } = useToast();
    const [providers, setProviders] = React.useState(initialProviders);
    const [invoices, setInvoices] = React.useState(initialInvoices);
    const [isProviderDialogOpen, setIsProviderDialogOpen] = React.useState(false);

    const form = useForm<InvoiceFormValues>({
        resolver: zodResolver(invoiceSchema),
        defaultValues: {
            providerId: "",
            lineItems: [{ description: "", quantity: 1, unitPrice: 0 }],
            appliedTaxes: [{ name: "IVA (21%)", rate: 21, type: 'add' }],
        },
    });

    const { fields: lineItems, append: appendLineItem, remove: removeLineItem } = useFieldArray({
        control: form.control, name: "lineItems"
    });
    
    const { fields: appliedTaxes, append: appendTax, remove: removeTax } = useFieldArray({
        control: form.control, name: "appliedTaxes"
    });

    const watchedLineItems = form.watch("lineItems");
    const watchedTaxes = form.watch("appliedTaxes");

    const baseAmount = React.useMemo(() => 
        watchedLineItems.reduce((acc, item) => acc + (item.quantity * item.unitPrice), 0)
    , [watchedLineItems]);

    const taxAmount = React.useMemo(() =>
        (watchedTaxes || []).reduce((acc, tax) => {
            const taxValue = baseAmount * (tax.rate / 100);
            return tax.type === 'add' ? acc + taxValue : acc - taxValue;
        }, 0)
    , [baseAmount, watchedTaxes]);

    const totalAmount = baseAmount + taxAmount;

    const handleProviderCreated = (newProvider: { name: string; cif: string; }) => {
        const newProviderData = { id: `prov-${Date.now()}`, name: newProvider.name };
        setProviders(prev => [...prev, newProviderData]);
        form.setValue('providerId', newProviderData.id);
    };

    const onSubmit = (data: InvoiceFormValues) => {
        console.log("Invoice Data:", data, { baseAmount, taxAmount, totalAmount });
        toast({
            title: "Factura Generada",
            description: "La nueva factura se ha guardado correctamente.",
        });
        form.reset();
    };
    
    const addTax = (tax: typeof taxConfigurations[0]) => {
        appendTax({ name: tax.name, rate: tax.rate, type: tax.type });
    };

    const getStatusBadgeVariant = (status: string) => {
        return status === 'Pagada' ? 'default' : status === 'Pendiente' ? 'secondary' : 'destructive';
    };

  return (
    <>
      <div className="flex flex-1 space-y-6 p-4 md:p-8">
        <h1 className="text-3xl font-bold">Facturación</h1>
        
        <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Emitir Nueva Factura</CardTitle>
                    <CardDescription>Completa los detalles para generar una nueva factura.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex items-end gap-2">
                        <FormField
                            control={form.control}
                            name="providerId"
                            render={({ field }) => (
                                <FormItem className="flex-1">
                                    <Label>Proveedor</Label>
                                    <Select onValueChange={field.onChange} value={field.value}>
                                        <FormControl>
                                            <SelectTrigger><SelectValue placeholder="Selecciona un proveedor" /></SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            {providers.map(p => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <Button type="button" variant="outline" size="icon" onClick={() => setIsProviderDialogOpen(true)}>
                            <PlusCircle className="h-4 w-4" />
                        </Button>
                    </div>

                    <Separator />
                    <Label>Conceptos de la Factura</Label>
                    <div className="border rounded-md">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="w-1/2">Descripción</TableHead>
                                    <TableHead>Cantidad</TableHead>
                                    <TableHead>Precio Unit. (€)</TableHead>
                                    <TableHead className="text-right">Total (€)</TableHead>
                                    <TableHead className="w-[50px]"></TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {lineItems.map((field, index) => (
                                    <TableRow key={field.id}>
                                        <TableCell>
                                            <Textarea {...form.register(`lineItems.${index}.description`)} placeholder="Descripción del servicio o producto" className="h-8"/>
                                        </TableCell>
                                        <TableCell>
                                            <Input {...form.register(`lineItems.${index}.quantity`)} type="number" step="0.01" className="h-8" />
                                        </TableCell>
                                        <TableCell>
                                            <Input {...form.register(`lineItems.${index}.unitPrice`)} type="number" step="0.01" className="h-8" />
                                        </TableCell>
                                        <TableCell className="text-right font-medium">
                                            {(watchedLineItems[index]?.quantity * watchedLineItems[index]?.unitPrice || 0).toFixed(2)}
                                        </TableCell>
                                        <TableCell>
                                             {lineItems.length > 1 && (
                                                <Button type="button" variant="ghost" size="icon" onClick={() => removeLineItem(index)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                                             )}
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                    <div className="flex justify-end">
                        <Button type="button" variant="outline" size="sm" onClick={() => appendLineItem({ description: "", quantity: 1, unitPrice: 0 })}>
                            <PlusCircle className="mr-2 h-4 w-4" /> Añadir Línea
                        </Button>
                    </div>
                    
                    <div className="flex justify-end">
                        <div className="w-full max-w-sm space-y-2">
                             <div className="flex justify-between">
                                <span className="text-muted-foreground">Base Imponible:</span>
                                <span className="font-medium">{baseAmount.toFixed(2)} €</span>
                            </div>
                            <Separator />
                            
                            {(watchedTaxes || []).map((tax, index) => (
                                <div key={index} className="flex justify-between items-center">
                                    <span className="text-muted-foreground flex items-center gap-2">
                                        <Button type="button" variant="ghost" size="icon" className="h-5 w-5" onClick={() => removeTax(index)}><Trash2 className="h-3 w-3 text-destructive"/></Button>
                                        {tax.name}:
                                    </span>
                                    <span className={cn("font-medium", tax.type === 'subtract' ? 'text-destructive' : '')}>
                                        {tax.type === 'subtract' ? '-' : ''}
                                        {(baseAmount * (tax.rate / 100)).toFixed(2)} €
                                    </span>
                                </div>
                            ))}
                             <div className="flex gap-1 flex-wrap">
                                {taxConfigurations.map(tax => (
                                     <Button key={tax.name} type="button" variant="outline" size="sm" className="h-auto py-0.5 px-2 text-xs" onClick={() => addTax(tax)}>
                                        + {tax.name}
                                     </Button>
                                ))}
                            </div>
                            
                            <Separator />
                            <div className="flex justify-between text-lg font-bold">
                                <span>TOTAL:</span>
                                <span>{totalAmount.toFixed(2)} €</span>
                            </div>
                        </div>
                    </div>

                    <div className="flex justify-end pt-4">
                        <Button type="submit"><InvoiceIcon className="mr-2 h-4 w-4"/> Generar Factura</Button>
                    </div>
                </CardContent>
            </Card>
        </form>
        </Form>
        
        <Card>
          <CardHeader>
            <CardTitle>Historial de Facturación</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Proveedor</TableHead>
                  <TableHead>Fecha Emisión</TableHead>
                  <TableHead className="text-right">Base Imponible (€)</TableHead>
                  <TableHead className="text-right">Impuestos (€)</TableHead>
                  <TableHead className="text-right">Total (€)</TableHead>
                  <TableHead className="text-center">Estado</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {invoices.length > 0 ? invoices.map((invoice) => (
                  <TableRow key={invoice.id}>
                    <TableCell className="font-medium">{invoice.providerName}</TableCell>
                    <TableCell>{format(new Date(invoice.date + 'T00:00:00'), 'dd/MM/yyyy')}</TableCell>
                    <TableCell className="text-right">{invoice.baseAmount.toFixed(2)}</TableCell>
                    <TableCell className="text-right">{invoice.taxAmount.toFixed(2)}</TableCell>
                    <TableCell className="text-right font-bold">{invoice.totalAmount.toFixed(2)}</TableCell>
                    <TableCell className="text-center">
                      <Badge variant={getStatusBadgeVariant(invoice.status) as any}>{invoice.status}</Badge>
                    </TableCell>
                  </TableRow>
                )) : (
                    <TableRow><TableCell colSpan={6} className="text-center h-24">No hay facturas.</TableCell></TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
      <ProviderCreationDialog 
        open={isProviderDialogOpen}
        onOpenChange={setIsProviderDialogOpen}
        onProviderCreated={handleProviderCreated}
        campaigns={mockCampaigns}
      />
    </>
  );
}
