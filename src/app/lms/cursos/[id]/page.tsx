// src/app/lms/cursos/[id]/page.tsx
"use client";
import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/auth-context";

export default function CursoDetallePage() {
  const params = useParams();
  const { user } = useAuth();
  const cursoId = Number(params.id);
  const [curso, setCurso] = useState<any>(null);

  useEffect(() => {
    if (!cursoId) return;
    fetch(`/api/lms/cursos/${cursoId}`)
      .then(res => res.json())
      .then(setCurso);
  }, [cursoId]);

  const enroll = async () => {
    if (!user) {
        alert("Necesitas estar logueado para inscribirte");
        return;
    }
    const res = await fetch("/api/lms/enroll", { 
        method: "POST", 
        headers:{'Content-Type':'application/json'}, 
        body: JSON.stringify({ courseId: cursoId, candidateId: user.username }) // Usar un ID de usuario real
    });
    const data = await res.json();
    alert("Inscrito: " + JSON.stringify(data));
  };


  if (!curso) return <div className="p-6">Cargando...</div>;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold">{curso.titulo}</h1>
      <p className="mb-4 text-muted-foreground">{curso.descripcion}</p>
      
      <Button onClick={enroll}>Inscribirme ahora</Button>

      <div className="mt-6 space-y-4">
          <h2 className="text-lg font-semibold mb-2">Módulos del Curso</h2>
          {curso.modules && curso.modules.length > 0 ? (
            curso.modules.map((m: any) => (
               <div key={m.id} className="p-4 border rounded-lg">
                    <h3 className="font-semibold">{m.titulo}</h3>
                    <p className="text-sm text-muted-foreground mt-1">{m.content_url}</p>
                    <div className="mt-3">
                         <Link href={`/lms/module/${m.id}`} passHref>
                           <Button variant="outline">Ver Módulo</Button>
                        </Link>
                    </div>
               </div>
            ))
          ) : (
            <p className="text-sm text-muted-foreground">No hay módulos definidos para este curso todavía.</p>
          )}
      </div>

       <div className="mt-6 space-y-4">
          <h2 className="text-lg font-semibold mb-2">Evaluaciones</h2>
           {curso.quizzes && curso.quizzes.length > 0 ? (
            curso.quizzes.map((q: any) => (
                <div key={q.id} className="p-4 border rounded-lg bg-muted/50">
                    <h3 className="font-semibold">{q.title}</h3>
                </div>
            ))
           ) : (
             <p className="text-sm text-muted-foreground">No hay quizzes definidos para este curso todavía.</p>
           )}
      </div>
    </div>
  );
}
