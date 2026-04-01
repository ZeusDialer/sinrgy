
"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Eye, Send, FileWarning, Edit, AlertTriangle } from "lucide-react";
import { getDocumentTemplates, getEmployees, createAmonestacion, type DocumentTemplate, type Amonestacion } from "@/services/documents";
import { Alert, AlertDescription, AlertTitle } from "./ui/alert";

const amonestacionSchema = z.object({
    employeeId: z.preprocess((val) => Number(val), z.number().min(1, "Debes seleccionar un empleado.")),
    templateId: z.string().min(1, "Debes seleccionar una plantilla de documento."),
    reason: z.string().min(10, "El motivo debe tener al menos 10 caracteres."),
});

type AmonestacionFormValues = z.infer<typeof amonestacionSchema>;

interface AmonestacionCreationDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSave: (amonestacion: Amonestacion) => void;
}

export function AmonestacionCreationDialog({ open, onOpenChange, onSave }: AmonestacionCreationDialogProps) {
    const { toast } = useToast();
    const [step, setStep] = React.useState(1);
    const [templates, setTemplates] = React.useState<DocumentTemplate[]>([]);
    const [employees, setEmployees] = React.useState<any[]>([]);
    const [previewContent, setPreviewContent] = React.useState("");

    const form = useForm<AmonestacionFormValues>({
        resolver: zodResolver(amonestacionSchema),
    });

    React.useEffect(() => {
        if (open) {
            async function loadData() {
                setTemplates(await getDocumentTemplates());
                setEmployees(await getEmployees());
            }
            loadData();
            setStep(1);
            form.reset();
        }
    }, [open, form]);

    const handleNext = async () => {
        const isValid = await form.trigger();
        if (isValid) {
            const values = form.getValues();
            const template = templates.find(t => t.id === values.templateId);
            const employee = employees.find(e => e.id === values.employeeId);

            if (template && employee) {
                let content = template.content;
                content = content.replace(/{{nombre_empleado}}/g, employee.name);
                content = content.replace(/{{fecha_actual}}/g, new Date().toLocaleDateString('es-ES'));
                content = content.replace(/{{motivo_falta}}/g, values.reason);
                setPreviewContent(content);
                setStep(2);
            }
        }
    };

    const onSubmit = async (data: AmonestacionFormValues) => {
        const template = templates.find(t => t.id === data.templateId);
        if (!template) return;
        
        const amonestacionData: Omit<Amonestacion, 'id' | 'signed'> = {
            employeeId: data.employeeId,
            date: new Date().toISOString(),
            type: template.type === 'Amonestación Leve' ? 'Leve' : 'Grave', // Simplified logic
            reason: data.reason,
            templateUsed: template.name,
        };
        
        const newAmonestacion = await createAmonestacion(amonestacionData);
        onSave(newAmonestacion);
        
        toast({
            title: "Documento Enviado",
            description: "El documento ha sido enviado al empleado y registrado en su expediente."
        });
        onOpenChange(false);
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-2xl">
                <DialogHeader>
                    <DialogTitle>
                        {step === 1 ? "Enviar Documento Oficial" : "Revisar y Confirmar Documento"}
                    </DialogTitle>
                    <DialogDescription>
                         {step === 1 ? "Selecciona el empleado, la plantilla y describe el motivo." : "Revisa el documento generado. Puedes editarlo antes de enviarlo."}
                    </DialogDescription>
                </DialogHeader>
                
                {step === 1 && (
                     <Form {...form}>
                        <form className="space-y-4 py-4">
                             <FormField control={form.control} name="employeeId" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Empleado</FormLabel>
                                    <Select onValueChange={field.onChange} value={String(field.value)}>
                                        <FormControl><SelectTrigger><SelectValue placeholder="Seleccionar empleado..." /></SelectTrigger></FormControl>
                                        <SelectContent>{employees.map(e => <SelectItem key={e.id} value={String(e.id)}>{e.name} ({e.country})</SelectItem>)}</SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                             )}/>
                             <FormField control={form.control} name="templateId" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Plantilla del Documento</FormLabel>
                                    <Select onValueChange={field.onChange} value={field.value}>
                                        <FormControl><SelectTrigger><SelectValue placeholder="Seleccionar plantilla..." /></SelectTrigger></FormControl>
                                        <SelectContent>
                                            {templates.map(t => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                             )}/>
                             <FormField control={form.control} name="reason" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Motivo Detallado / Observaciones</FormLabel>
                                    <FormControl><Textarea placeholder="Ej: No se presentó a su turno el día X sin previo aviso." {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                             )}/>
                        </form>
                    </Form>
                )}

                {step === 2 && (
                    <div className="space-y-4">
                        <Alert>
                            <AlertTriangle className="h-4 w-4" />
                            <AlertTitle>Modo de Edición</AlertTitle>
                            <AlertDescription>
                                Estás viendo el documento final. Puedes hacer modificaciones directamente en el texto antes de enviarlo.
                            </AlertDescription>
                        </Alert>
                         <Textarea 
                            value={previewContent} 
                            onChange={(e) => setPreviewContent(e.target.value)}
                            className="h-64"
                         />
                    </div>
                )}

                <DialogFooter className="pt-4">
                    {step === 1 && (
                        <>
                            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Cancelar</Button>
                            <Button type="button" onClick={handleNext}><Eye className="mr-2 h-4 w-4" /> Previsualizar Documento</Button>
                        </>
                    )}
                    {step === 2 && (
                         <>
                            <Button type="button" variant="ghost" onClick={() => setStep(1)}>Volver a Edición</Button>
                            <Button type="button" onClick={form.handleSubmit(onSubmit)}><Send className="mr-2 h-4 w-4" /> Enviar y Registrar</Button>
                        </>
                    )}
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
