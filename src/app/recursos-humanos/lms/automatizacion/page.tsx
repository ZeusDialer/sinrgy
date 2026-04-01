
"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { PlusCircle, Edit, Trash2, Bot, BookOpen } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { lmsService, type ReglaFormacion, type Curso } from "@/services/lms";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { WIDGET_CATALOG } from "@/app/dashboard/personalizado/widget-catalog";

const kpiOptions = WIDGET_CATALOG
    .filter(widget => !widget.isChart) // Exclude charts, only include KPI cards
    .map(widget => ({
        value: widget.id,
        label: widget.title,
    }));


const userGroupOptions = [
    { value: 'todos', label: 'Todos los Comerciales' },
    { value: 'internos', label: 'Comerciales Internos' },
    { value: 'externos', label: 'Comerciales Externos' },
];

const ruleSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1, "El nombre de la regla es requerido."),
  kpi: z.string().min(1, "Debe seleccionar un KPI."),
  condition: z.enum(['menor_que', 'mayor_que']),
  threshold: z.preprocess((a) => parseFloat(z.string().parse(a || '0')), z.number()),
  userGroup: z.string().min(1, "Debe seleccionar un grupo de usuarios."),
  courseId: z.preprocess((a) => parseInt(z.string().parse(a || '0'), 10), z.number()),
  message: z.string().min(10, "El mensaje de recomendación es requerido."),
});

type RuleFormValues = z.infer<typeof ruleSchema>;

export default function AutomatizacionPage() {
    const { toast } = useToast();
    const [rules, setRules] = React.useState<ReglaFormacion[]>([]);
    const [courses, setCourses] = React.useState<Curso[]>([]);
    const [editingRule, setEditingRule] = React.useState<ReglaFormacion | null>(null);

    const form = useForm<RuleFormValues>({
        resolver: zodResolver(ruleSchema),
        defaultValues: { name: "", kpi: "", condition: 'menor_que', threshold: 0, userGroup: 'todos', message: "" },
    });
    
    React.useEffect(() => {
        async function loadData() {
            setRules(await lmsService.getReglasDeFormacion());
            setCourses(await lmsService.getCursos());
        }
        loadData();
    }, []);
    
    React.useEffect(() => {
        if (editingRule) {
            form.reset({
                ...editingRule,
                courseId: Number(editingRule.courseId)
            });
        } else {
            form.reset({ name: "", kpi: "", condition: 'menor_que', threshold: 0, userGroup: 'todos', message: "" });
        }
    }, [editingRule, form]);

    const handleSaveRule = (data: RuleFormValues) => {
        if (editingRule) {
            setRules(prev => prev.map(r => r.id === editingRule.id ? { ...data, id: r.id } : r));
            toast({ title: "Regla Actualizada", description: `La regla "${data.name}" ha sido guardada.` });
        } else {
            const newRule: ReglaFormacion = { ...data, id: `rule-${Date.now()}` };
            setRules(prev => [...prev, newRule]);
            toast({ title: "Regla Creada", description: `La regla "${data.name}" ha sido creada.` });
        }
        setEditingRule(null);
        form.reset();
    };
    
    const handleDeleteRule = (ruleId: string) => {
        setRules(prev => prev.filter(r => r.id !== ruleId));
        toast({ title: "Regla Eliminada", variant: "destructive" });
    }

    return (
        <div className="flex-1 space-y-6 p-4 md:p-8">
            <h1 className="text-3xl font-bold">Formación Automatizada</h1>
            <p className="text-muted-foreground">Crea reglas para recomendar cursos automáticamente a los comerciales según su rendimiento.</p>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                <Card className="lg:col-span-1">
                    <CardHeader>
                        <CardTitle>{editingRule ? 'Editar Regla' : 'Crear Nueva Regla de Formación'}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Form {...form}>
                            <form onSubmit={form.handleSubmit(handleSaveRule)} className="space-y-4">
                                <FormField control={form.control} name="name" render={({ field }) => ( <FormItem><FormLabel>Nombre de la Regla</FormLabel><FormControl><Input placeholder="Ej: Clawback Alto - Internos" {...field} /></FormControl><FormMessage /></FormItem> )}/>
                                <div className="grid grid-cols-2 gap-4">
                                     <FormField control={form.control} name="kpi" render={({ field }) => ( <FormItem><FormLabel>Si el KPI</FormLabel><Select onValueChange={field.onChange} value={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Selecciona KPI..." /></SelectTrigger></FormControl><SelectContent>{kpiOptions.map(opt => <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>)}</SelectContent></Select><FormMessage /></FormItem> )}/>
                                     <FormField control={form.control} name="condition" render={({ field }) => ( <FormItem><FormLabel>es</FormLabel><Select onValueChange={field.onChange} value={field.value}><FormControl><SelectTrigger><SelectValue/></SelectTrigger></FormControl><SelectContent><SelectItem value="mayor_que">Mayor que</SelectItem><SelectItem value="menor_que">Menor que</SelectItem></SelectContent></Select><FormMessage /></FormItem> )}/>
                                </div>
                                <FormField control={form.control} name="threshold" render={({ field }) => ( <FormItem><FormLabel>que el valor</FormLabel><FormControl><Input type="number" placeholder="Ej: 20" {...field} /></FormControl><FormMessage /></FormItem> )}/>
                                <FormField control={form.control} name="userGroup" render={({ field }) => ( <FormItem><FormLabel>entonces, para el grupo</FormLabel><Select onValueChange={field.onChange} value={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Selecciona grupo..." /></SelectTrigger></FormControl><SelectContent>{userGroupOptions.map(opt => <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>)}</SelectContent></Select><FormMessage /></FormItem> )}/>
                                <FormField control={form.control} name="courseId" render={({ field }) => ( <FormItem><FormLabel>recomendar el curso</FormLabel><Select onValueChange={field.onChange} value={String(field.value)}><FormControl><SelectTrigger><SelectValue placeholder="Selecciona curso..." /></SelectTrigger></FormControl><SelectContent>{courses.map(c => <SelectItem key={c.id} value={String(c.id)}>{c.titulo}</SelectItem>)}</SelectContent></Select><FormMessage /></FormItem> )}/>
                                <FormField control={form.control} name="message" render={({ field }) => ( <FormItem><FormLabel>mostrando este mensaje</FormLabel><FormControl><Textarea placeholder="Ej: Tu índice de bajas ha subido. Te recomendamos este curso para mejorar." {...field} /></FormControl><FormMessage /></FormItem> )}/>
                                <div className="flex justify-end gap-2 pt-2">
                                    {editingRule && <Button variant="ghost" onClick={() => setEditingRule(null)}>Cancelar Edición</Button>}
                                    <Button type="submit"><PlusCircle className="mr-2 h-4 w-4"/> {editingRule ? 'Actualizar Regla' : 'Crear Regla'}</Button>
                                </div>
                            </form>
                        </Form>
                    </CardContent>
                </Card>

                <Card className="lg:col-span-2">
                    <CardHeader>
                        <CardTitle>Reglas Activas</CardTitle>
                        <CardDescription>Este es el listado de todas las automatizaciones de formación configuradas.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Nombre</TableHead>
                                    <TableHead>Condición</TableHead>
                                    <TableHead>Curso Recomendado</TableHead>
                                    <TableHead className="text-right">Acciones</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {rules.map(rule => (
                                    <TableRow key={rule.id}>
                                        <TableCell className="font-medium">{rule.name}</TableCell>
                                        <TableCell>
                                            <Badge variant="outline">{kpiOptions.find(o => o.value === rule.kpi)?.label} {rule.condition === 'mayor_que' ? '>' : '<'} {rule.threshold}</Badge>
                                        </TableCell>
                                        <TableCell>
                                            <span className="flex items-center gap-2 text-sm"><BookOpen className="h-4 w-4 text-muted-foreground"/>{courses.find(c => c.id === rule.courseId)?.titulo || 'Curso no encontrado'}</span>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <Button variant="ghost" size="icon" onClick={() => setEditingRule(rule)}><Edit className="h-4 w-4"/></Button>
                                            <Button variant="ghost" size="icon" onClick={() => handleDeleteRule(rule.id!)}><Trash2 className="h-4 w-4 text-destructive"/></Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
