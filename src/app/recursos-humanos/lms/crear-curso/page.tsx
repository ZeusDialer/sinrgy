// src/app/recursos-humanos/lms/crear-curso/page.tsx
"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";

const courseSchema = z.object({
  titulo: z.string().min(3, "El título debe tener al menos 3 caracteres."),
  slug: z.string().min(3, "El slug es requerido.").regex(/^[a-z0-9-]+$/, "El slug solo puede contener letras minúsculas, números y guiones."),
  descripcion: z.string().optional(),
});

type CourseFormValues = z.infer<typeof courseSchema>;

export default function CrearCursoPage() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  const form = useForm<CourseFormValues>({
    resolver: zodResolver(courseSchema),
    defaultValues: {
      titulo: "",
      slug: "",
      descripcion: "",
    },
  });

  const onSubmit = async (data: CourseFormValues) => {
    setLoading(true);
    try {
      const res = await fetch("/api/lms/cursos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, creado_por: 1 }), // Hardcoded user ID
      });
      if (!res.ok) throw new Error('Failed to create course');
      const newCourse = await res.json();
      toast({ title: 'Curso Creado', description: `El curso "${newCourse.titulo}" se ha guardado.` });
      form.reset();
    } catch (err) {
      toast({ variant: 'destructive', title: 'Error', description: 'No se pudo crear el curso.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6">
      <Card className="max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle>Crear Nuevo Curso</CardTitle>
          <CardDescription>Define la información básica para un nuevo curso de formación.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField control={form.control} name="titulo" render={({ field }) => ( <FormItem><FormLabel>Título del Curso</FormLabel><FormControl><Input placeholder="Ej: Técnicas de Venta Avanzadas" {...field} /></FormControl><FormMessage /></FormItem> )}/>
              <FormField control={form.control} name="slug" render={({ field }) => ( <FormItem><FormLabel>Slug (identificador único en URL)</FormLabel><FormControl><Input placeholder="ej: tecnicas-venta-avanzadas" {...field} /></FormControl><FormMessage /></FormItem> )}/>
              <FormField control={form.control} name="descripcion" render={({ field }) => ( <FormItem><FormLabel>Descripción</FormLabel><FormControl><Textarea placeholder="Describe brevemente de qué trata el curso." {...field} /></FormControl><FormMessage /></FormItem> )}/>
              <Button type="submit" disabled={loading}>
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Guardar Curso
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
