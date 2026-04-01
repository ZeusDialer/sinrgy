
"use client";

import * as React from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { PlusCircle, Trash2, GripVertical, Settings, BrainCircuit } from "lucide-react";
import { getTestTemplates, type TestTemplate, type TestQuestion } from "@/services/recruitment";
import { Label } from "@/components/ui/label";

const questionSchema = z.object({
  id: z.string(),
  type: z.enum(["text", "textarea", "radio", "email", "tel"]),
  label: z.string().min(1, "La etiqueta no puede estar vacía."),
  options: z.string().optional(),
  required: z.boolean(),
});

const testTemplateSchema = z.object({
  id: z.string(),
  name: z.string().min(1, "El nombre del test es requerido."),
  description: z.string().min(1, "La descripción es requerida."),
  questions: z.array(questionSchema),
});

type TestTemplateFormValues = z.infer<typeof testTemplateSchema>;

export default function TestManagementPage() {
    const { toast } = useToast();
    const [templates, setTemplates] = React.useState<TestTemplate[]>([]);
    const [selectedTemplateId, setSelectedTemplateId] = React.useState<string>("");
    const [isLoading, setIsLoading] = React.useState(true);

    const form = useForm<TestTemplateFormValues>({
        resolver: zodResolver(testTemplateSchema),
    });

    const { fields, append, remove, replace } = useFieldArray({
        control: form.control,
        name: "questions"
    });

    React.useEffect(() => {
        async function loadTemplates() {
            try {
                const data = await getTestTemplates();
                setTemplates(data);
                if (data.length > 0) {
                    setSelectedTemplateId(data[0].id);
                    form.reset(data[0]);
                }
            } catch (error) {
                toast({ variant: 'destructive', title: 'Error', description: 'No se pudieron cargar las plantillas de tests.' });
            } finally {
                setIsLoading(false);
            }
        }
        loadTemplates();
    }, [form, toast]);

    const handleTemplateChange = (id: string) => {
        const template = templates.find(t => t.id === id);
        if (template) {
            setSelectedTemplateId(id);
            form.reset(template);
        }
    };
    
    const onSubmit = (data: TestTemplateFormValues) => {
        console.log("Saving test template:", data);
        // In a real app, this would call an update service
        const updatedTemplates = templates.map(t => t.id === data.id ? data : t);
        setTemplates(updatedTemplates);
        toast({
            title: "Plantilla de Test Guardada",
            description: `El test "${data.name}" ha sido actualizado correctamente.`,
        });
    }

    return (
        <div className="flex-1 space-y-6 p-4 md:p-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold">Gestión de Pruebas Psicotécnicas</h1>
                    <p className="text-muted-foreground">Configura las preguntas para cada test de evaluación.</p>
                </div>
                 <Button onClick={form.handleSubmit(onSubmit)} disabled={isLoading || !selectedTemplateId}>
                    <Settings className="mr-2 h-4 w-4" />
                    Guardar Cambios en el Test
                 </Button>
            </div>
            
            <Card>
                <CardHeader>
                    <CardTitle>Editor de Pruebas</CardTitle>
                    <CardDescription>Selecciona un test para editar su contenido y preguntas.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="mb-6">
                        <Label htmlFor="template-select">Seleccionar Plantilla de Test</Label>
                        <Select value={selectedTemplateId} onValueChange={handleTemplateChange} disabled={isLoading}>
                            <SelectTrigger id="template-select">
                                <SelectValue placeholder="Cargando plantillas..." />
                            </SelectTrigger>
                            <SelectContent>
                                {templates.map(t => (
                                    <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    {selectedTemplateId && (
                         <Form {...form}>
                            <form className="space-y-6">
                                <FormField control={form.control} name="name" render={({ field }) => ( <FormItem><FormLabel>Nombre del Test</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem> )}/>
                                <FormField control={form.control} name="description" render={({ field }) => ( <FormItem><FormLabel>Descripción</FormLabel><FormControl><Textarea {...field} /></FormControl><FormMessage /></FormItem> )}/>

                                <Card>
                                    <CardHeader>
                                        <CardTitle className="text-lg">Preguntas del Test</CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        {fields.map((field, index) => (
                                            <div key={field.id} className="p-4 border rounded-lg bg-background">
                                                 <div className="flex items-start gap-4">
                                                    <div className="flex-1 space-y-4">
                                                        <FormField control={form.control} name={`questions.${index}.label`} render={({ field }) => ( <FormItem><FormLabel>Texto de la Pregunta</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem> )}/>
                                                         <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                            <FormField control={form.control} name={`questions.${index}.type`} render={({ field }) => (
                                                                <FormItem>
                                                                    <FormLabel>Tipo de Campo</FormLabel>
                                                                    <Select onValueChange={field.onChange} value={field.value}>
                                                                        <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                                                                        <SelectContent>
                                                                            <SelectItem value="text">Texto Corto</SelectItem>
                                                                            <SelectItem value="textarea">Párrafo</SelectItem>
                                                                            <SelectItem value="radio">Selección Única</SelectItem>
                                                                        </SelectContent>
                                                                    </Select>
                                                                </FormItem>
                                                            )}/>
                                                            <FormField control={form.control} name={`questions.${index}.options`} render={({ field }) => (
                                                                <FormItem>
                                                                    <FormLabel>Opciones (separadas por comas)</FormLabel>
                                                                    <FormControl><Input placeholder="Opción 1, Opción 2" {...field} /></FormControl>
                                                                </FormItem>
                                                            )}/>
                                                        </div>
                                                    </div>
                                                    <div className="flex flex-col items-center gap-2 pt-1">
                                                        <Button type="button" variant="ghost" size="icon" onClick={() => remove(index)}><Trash2 className="h-4 w-4 text-destructive"/></Button>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                         <Button type="button" variant="outline" size="sm" className="mt-4" onClick={() => append({ id: `q${Date.now()}`, type: 'text', label: '', required: false })}>
                                            <PlusCircle className="mr-2 h-4 w-4"/> Añadir Pregunta
                                        </Button>
                                    </CardContent>
                                </Card>
                            </form>
                         </Form>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
