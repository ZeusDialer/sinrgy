
"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { saveDocumentTemplate, updateDocumentTemplate, type DocumentTemplate } from "@/services/documents";
import { ScrollArea } from "./ui/scroll-area";
import { Alert, AlertDescription, AlertTitle } from "./ui/alert";
import { Info } from "lucide-react";

const templateSchema = z.object({
    id: z.string().optional(),
    name: z.string().min(1, "El nombre de la plantilla es requerido."),
    type: z.enum(['Amonestación Leve', 'Amonestación Grave', 'Contrato', 'Otro']),
    content: z.string().min(10, "El contenido no puede estar vacío."),
});

type TemplateFormValues = z.infer<typeof templateSchema>;

interface DocumentEditorDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    template: DocumentTemplate | null;
    onSave: (template: DocumentTemplate) => void;
}

export function DocumentEditorDialog({ open, onOpenChange, template, onSave }: DocumentEditorDialogProps) {
    const { toast } = useToast();
    const isEditing = !!template;

    const form = useForm<TemplateFormValues>({
        resolver: zodResolver(templateSchema),
    });

    React.useEffect(() => {
        if (open) {
            form.reset(template || { name: '', type: 'Otro', content: '' });
        }
    }, [open, template, form]);

    const onSubmit = async (data: TemplateFormValues) => {
        try {
            let savedTemplate;
            if (isEditing && template) {
                savedTemplate = await updateDocumentTemplate(template.id, data);
            } else {
                savedTemplate = await saveDocumentTemplate(data);
            }
            if(savedTemplate) onSave(savedTemplate);

            toast({ title: "Plantilla Guardada", description: "El documento se ha guardado correctamente." });
            onOpenChange(false);
        } catch (error) {
            toast({ variant: 'destructive', title: "Error", description: "No se pudo guardar la plantilla." });
        }
    };

    const handleInsertVariable = (variable: string) => {
        const currentContent = form.getValues("content") || "";
        form.setValue("content", currentContent + `{{${variable}}}`);
    }

    const availableVariables = ["nombre_empleado", "fecha_actual", "motivo_falta", "nombre_empresa", "cargo_empleado"];

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-3xl">
                <DialogHeader>
                    <DialogTitle>{isEditing ? 'Editar Plantilla' : 'Crear Nueva Plantilla'}</DialogTitle>
                    <DialogDescription>
                        Define el contenido y las variables de este documento oficial.
                    </DialogDescription>
                </DialogHeader>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                             <FormField control={form.control} name="name" render={({ field }) => ( <FormItem><FormLabel>Nombre de la Plantilla</FormLabel><FormControl><Input placeholder="Ej: Amonestación Leve (España)" {...field} /></FormControl><FormMessage /></FormItem> )}/>
                             <FormField control={form.control} name="type" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Tipo de Documento</FormLabel>
                                    <Select onValueChange={field.onChange} value={field.value}>
                                        <FormControl><SelectTrigger><SelectValue/></SelectTrigger></FormControl>
                                        <SelectContent>
                                            <SelectItem value="Amonestación Leve">Amonestación Leve</SelectItem>
                                            <SelectItem value="Amonestación Grave">Amonestación Grave</SelectItem>
                                            <SelectItem value="Contrato">Contrato</SelectItem>
                                            <SelectItem value="Otro">Otro</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </FormItem>
                             )}/>
                        </div>
                        
                         <FormField control={form.control} name="content" render={({ field }) => (
                            <FormItem>
                                <FormLabel>Contenido del Documento</FormLabel>
                                <FormControl>
                                    <Textarea placeholder="Estimado/a {{nombre_empleado}},..." {...field} className="min-h-[250px] font-mono" />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                         )}/>

                        <Alert>
                            <Info className="h-4 w-4" />
                            <AlertTitle>Variables Disponibles</AlertTitle>
                            <AlertDescription>
                                Haz clic para insertar una variable en el texto. Se reemplazarán automáticamente.
                                <div className="flex flex-wrap gap-2 mt-2">
                                    {availableVariables.map(v => (
                                        <Button key={v} type="button" size="sm" variant="outline" onClick={() => handleInsertVariable(v)}>
                                            {"{{"}{v}{"}}"}
                                        </Button>
                                    ))}
                                </div>
                            </AlertDescription>
                        </Alert>
                         
                        <DialogFooter className="pt-4">
                            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Cancelar</Button>
                            <Button type="submit">Guardar Plantilla</Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    );
}
