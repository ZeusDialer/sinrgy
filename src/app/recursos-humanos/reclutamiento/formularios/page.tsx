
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
import { PlusCircle, Trash2, GripVertical, Settings, Link as LinkIcon } from "lucide-react";
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Label } from "@/components/ui/label";
import { MultiSelectFilter } from "@/components/ui/multi-select-filter";


// Mock data for available tests, now complete
const availableTests = [
    { value: 'test-spt', label: 'Test Psicotécnico de Ventas (SPT)' },
    { value: 'test-disc', label: 'Test de Personalidad DISC' },
    { value: 'test-resilience', label: 'Test de Resiliencia' },
    { value: 'test-roleplay', label: 'Role-Play Simulado' },
    { value: 'test-cot', label: 'Test de Orientación al Cliente (COT)' },
    { value: 'test-bigfive', label: 'Test de los Cinco Grandes (Big Five)' },
    { value: 'test-multitask', label: 'Test de Capacidad Multitarea' },
];


const questionSchema = z.object({
  id: z.string().optional(),
  type: z.enum(["text", "textarea", "radio", "email", "tel"]),
  label: z.string().min(1, "La etiqueta no puede estar vacía."),
  options: z.string().optional(),
  required: z.boolean(),
});

const formBuilderSchema = z.object({
  title: z.string().min(3, "El título es requerido."),
  description: z.string().optional(),
  questions: z.array(questionSchema),
  assignedTests: z.array(z.string()),
});

type FormBuilderValues = z.infer<typeof formBuilderSchema>;

// Draggable Question Item Component
function SortableQuestion({ id, index, control, remove, isSorting }: { id: any, index: number, control: any, remove: any, isSorting: boolean }) {
    const { attributes, listeners, setNodeRef, transform, transition } = useSortable({id});

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
    };

    return (
        <div ref={setNodeRef} style={style} className={`p-4 border rounded-lg bg-background ${isSorting ? 'shadow-lg' : ''}`}>
            <div className="flex items-start gap-4">
                <div {...attributes} {...listeners} className="cursor-grab p-2">
                    <GripVertical />
                </div>
                <div className="flex-1 space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField control={control} name={`questions.${index}.label`} render={({ field }) => ( <FormItem><FormLabel>Texto de la Pregunta</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem> )}/>
                        <FormField control={control} name={`questions.${index}.type`} render={({ field }) => (
                            <FormItem>
                                <FormLabel>Tipo de Campo</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                                    <SelectContent>
                                        <SelectItem value="text">Texto Corto</SelectItem>
                                        <SelectItem value="email">Email</SelectItem>
                                        <SelectItem value="tel">Teléfono</SelectItem>
                                        <SelectItem value="textarea">Párrafo</SelectItem>
                                        <SelectItem value="radio">Selección Única</SelectItem>
                                    </SelectContent>
                                </Select>
                            </FormItem>
                        )}/>
                    </div>
                     <FormField control={control} name={`questions.${index}.options`} render={({ field }) => (
                        <FormItem>
                            <FormLabel>Opciones (para Selección Única, separadas por comas)</FormLabel>
                            <FormControl><Input placeholder="Opción 1, Opción 2, Opción 3" {...field} /></FormControl>
                        </FormItem>
                    )}/>
                </div>
                <div className="flex flex-col items-center gap-2 pt-1">
                    <Label className="text-xs">Requerido</Label>
                    <FormField control={control} name={`questions.${index}.required`} render={({ field }) => (
                        <FormItem><FormControl><Switch checked={field.value} onCheckedChange={field.onChange} /></FormControl></FormItem>
                    )}/>
                </div>
                <Button type="button" variant="ghost" size="icon" onClick={() => remove(index)}><Trash2 className="h-4 w-4 text-destructive"/></Button>
            </div>
        </div>
    );
}

export default function ApplicationFormBuilderPage() {
    const { toast } = useToast();
    const [isSorting, setIsSorting] = React.useState(false);

    const form = useForm<FormBuilderValues>({
        resolver: zodResolver(formBuilderSchema),
        defaultValues: {
            title: "Oferta de Empleo: Agente de Ventas",
            description: "Buscamos personas con gran capacidad de comunicación y orientación a resultados. Rellena el formulario para inscribirte.",
            questions: [
                { id: "q1", type: "text", label: "Nombre Completo", required: true },
                { id: "q2", type: "email", label: "Email de Contacto", required: true },
                { id: "q3", type: "tel", label: "Teléfono", required: true },
            ],
            assignedTests: [],
        },
    });

    const { fields, append, remove, move } = useFieldArray({
        control: form.control,
        name: "questions",
    });

    const sensors = useSensors(
        useSensor(PointerSensor),
        useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
    );

    function handleDragEnd(event: any) {
        const {active, over} = event;
        if (active.id !== over.id) {
          move(
            fields.findIndex((item) => item.id === active.id),
            fields.findIndex((item) => item.id === over.id)
          );
        }
        setIsSorting(false);
    }
    
     function handleDragStart() {
        setIsSorting(true);
    }

    const onSubmit = (data: FormBuilderValues) => {
        console.log("Saving form template:", data);
        toast({
            title: "Formulario Guardado",
            description: "La plantilla del formulario de postulación ha sido actualizada.",
        });
    };

    return (
        <div className="flex-1 space-y-6 p-4 md:p-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold">Constructor de Formularios de Postulación</h1>
                    <p className="text-muted-foreground">Diseña y gestiona el formulario que verán tus candidatos.</p>
                </div>
                 <Button onClick={form.handleSubmit(onSubmit)}>
                    <Settings className="mr-2 h-4 w-4" />
                    Guardar Configuración del Formulario
                 </Button>
            </div>

            <Form {...form}>
                <form className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Contenido Principal del Formulario</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <FormField control={form.control} name="title" render={({ field }) => ( <FormItem><FormLabel>Título Principal</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem> )}/>
                            <FormField control={form.control} name="description" render={({ field }) => ( <FormItem><FormLabel>Descripción / Introducción</FormLabel><FormControl><Textarea {...field} /></FormControl><FormMessage /></FormItem> )}/>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Preguntas del Formulario</CardTitle>
                            <CardDescription>Añade, elimina y reordena las preguntas que el candidato deberá responder.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
                                <SortableContext items={fields} strategy={verticalListSortingStrategy}>
                                    <div className="space-y-4">
                                        {fields.map((field, index) => (
                                            <SortableQuestion key={field.id} id={field.id} index={index} control={form.control} remove={remove} isSorting={isSorting} />
                                        ))}
                                    </div>
                                </SortableContext>
                            </DndContext>
                            <Button type="button" variant="outline" size="sm" className="mt-4" onClick={() => append({ id: `q${Date.now()}`, type: 'text', label: '', required: false })}>
                                <PlusCircle className="mr-2 h-4 w-4"/> Añadir Pregunta
                            </Button>
                        </CardContent>
                    </Card>

                     <Card>
                        <CardHeader>
                            <CardTitle>Pruebas Psicotécnicas Asociadas</CardTitle>
                            <CardDescription>Selecciona los tests que el candidato deberá realizar como parte de su postulación inicial.</CardDescription>
                        </CardHeader>
                        <CardContent>
                             <FormField
                                control={form.control}
                                name="assignedTests"
                                render={({ field }) => (
                                    <FormItem>
                                        <MultiSelectFilter
                                            options={availableTests}
                                            selected={field.value}
                                            onChange={field.onChange}
                                            placeholder="Seleccionar tests..."
                                        />
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </CardContent>
                    </Card>
                </form>
            </Form>
        </div>
    );
}
