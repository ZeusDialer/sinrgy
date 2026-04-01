// src/app/recursos-humanos/lms/cursos/page.tsx
"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { type Curso } from "@/services/lms";

export default function CursosListPage() {
  const [cursos, setCursos] = useState<Curso[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(()=> {
    (async ()=> {
      try {
        const res = await fetch("/api/lms/cursos");
        if (!res.ok) throw new Error("Failed to fetch");
        const data = await res.json();
        setCursos(data || []);
      } catch (error) {
        console.error("Failed to load courses", error);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) {
      return <div className="p-6">Cargando cursos...</div>
  }

  return (
    <div className="p-6">
       <Card>
        <CardHeader>
            <CardTitle>Gestión de Cursos</CardTitle>
            <CardDescription>Listado de todos los cursos disponibles en la plataforma.</CardDescription>
        </CardHeader>
        <CardContent>
            <div className="grid gap-4">
                {cursos.map(c => (
                <div key={c.id} className="p-4 border rounded-lg flex justify-between items-center">
                    <div>
                    <div className="font-semibold">{c.titulo}</div>
                    <div className="text-sm text-muted-foreground">{c.descripcion}</div>
                    </div>
                    <div className="flex gap-2">
                    <Link href={`/recursos-humanos/lms/cursos/${c.id}`} passHref>
                      <Button variant="outline">Gestionar</Button>
                    </Link>
                    <Link href={`/lms/cursos/${c.id}`} passHref>
                        <Button>Ver como Alumno</Button>
                    </Link>
                    </div>
                </div>
                ))}
                {cursos.length === 0 && <p className="text-muted-foreground text-center">No hay cursos creados.</p>}
            </div>
        </CardContent>
       </Card>
    </div>
  );
}
