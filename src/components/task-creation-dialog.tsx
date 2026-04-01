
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
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { PlusCircle } from "lucide-react";
import { MultiSelectCombobox, type Option } from "@/components/ui/multi-select-combobox";
import { DatePicker } from "./ui/date-picker";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";

const users: Option[] = [
    { value: "juan.perez@synergy.com", label: "Juan Pérez (Comercial)" },
    { value: "ana.lopez@synergy.com", label: "Ana López (Comercial)" },
    { value: "carlos.garcia@externo.com", label: "Carlos García (Externo)" },
    { value: "contabilidad@synergy.com", label: "Equipo de Contabilidad" },
    { value: "soporte@synergy.com", label: "Soporte Técnico" },
    { value: "master@synergy.com", label: "Equipo Master" },
];

const departments: Option[] = [
    { value: "comercial", label: "Comercial" },
    { value: "soporte_tecnico", label: "Soporte Técnico" },
    { value: "facturacion", label: "Facturación" },
    { value: "backoffice", label: "Backoffice" },
];

const taskSchema = z.object({
  description: z.string().min(1, "La descripción es requerida."),
  assignedTo: z.array(z.string()).min(1, "Debes asignar la tarea al menos a un usuario."),
  department: z.string().optional(),
  dueDate: z.date({ required_error: "La fecha de vencimiento es requerida."}),
  priority: z.enum(['Baja', 'Media', 'Alta'], { required_error: "La prioridad es requerida."}),
});

type TaskFormValues = z.infer<typeof taskSchema>;

interface TaskCreationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function TaskCreationDialog({ open, onOpenChange }: TaskCreationDialogProps) {
    const { toast } = useToast();

    const form = useForm<TaskFormValues>({
        resolver: zodResolver(taskSchema),
        defaultValues: {
            description: "",
            assignedTo: [],
            priority: 'Media',
        },
    });

    const handleCreateTask = (data: TaskFormValues) => {
        // Here you would implement the actual task creation logic
        console.log("Creating task:", data);
        toast({
            title: "Tarea Creada",
            description: "La nueva tarea ha sido creada y asignada.",
        });
        onOpenChange(false);
        form.reset();
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-xl">
                <DialogHeader>
                    <DialogTitle>Crear Nueva Tarea/Incidencia</DialogTitle>
                    <DialogDescription>
                        Define la tarea, asígnala a un departamento o usuario y establece una fecha de vencimiento.
                    </DialogDescription>
                </DialogHeader>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(handleCreateTask)} className="space-y-4 py-4">
                        <FormField
                            control={form.control}
                            name="description"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Descripción de la Tarea</FormLabel>
                                    <FormControl>
                                        <Textarea
                                            placeholder="Ej: Preparar el informe de ventas del Q3 para la revisión..."
                                            {...field}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                         <FormField
                            control={form.control}
                            name="department"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Departamento</FormLabel>
                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                        <FormControl><SelectTrigger><SelectValue placeholder="Selecciona un departamento..."/></SelectTrigger></FormControl>
                                        <SelectContent>
                                            {departments.map(d => <SelectItem key={d.value} value={d.value}>{d.label}</SelectItem>)}
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                         <FormField
                            control={form.control}
                            name="assignedTo"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Asignar a</FormLabel>
                                    <MultiSelectCombobox
                                        options={users}
                                        selected={field.value}
                                        onChange={field.onChange}
                                        placeholder="Selecciona usuarios..."
                                        className="w-full"
                                    />
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <div className="grid grid-cols-2 gap-4">
                             <FormField
                                control={form.control}
                                name="dueDate"
                                render={({ field }) => (
                                    <FormItem className="flex flex-col">
                                        <FormLabel>Fecha de Vencimiento</FormLabel>
                                        <DatePicker
                                            date={field.value}
                                            setDate={field.onChange}
                                        />
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                             <FormField
                                control={form.control}
                                name="priority"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Prioridad</FormLabel>
                                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                                            <FormControl><SelectTrigger><SelectValue/></SelectTrigger></FormControl>
                                            <SelectContent>
                                                <SelectItem value="Baja">Baja</SelectItem>
                                                <SelectItem value="Media">Media</SelectItem>
                                                <SelectItem value="Alta">Alta</SelectItem>
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>
                        
                        <DialogFooter>
                            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
                                Cancelar
                            </Button>
                            <Button type="submit">
                                <PlusCircle className="mr-2 h-4 w-4" />
                                Crear Tarea
                            </Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    );
}
