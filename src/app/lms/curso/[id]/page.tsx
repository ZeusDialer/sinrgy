// src/app/lms/curso/[id]/page.tsx
"use client";
import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardContent, CardTitle, CardDescription } from "@/components/ui/card";
import { useAuth } from "@/context/auth-context";

export default function CursoLearnerPage() {
  const params = useParams();
  const { user } = useAuth();
  const cursoId = Number(params.id);
  const [curso, setCurso] = useState<any>(null);
  const [modules, setModules] = useState<any[]>([]);

  useEffect(()=> {
    if (!cursoId) return;
    (async ()=> {
      try {
        const res = await fetch(`/api/lms/cursos/${cursoId}`); 
        if (!res.ok) throw new Error('Curso no encontrado');
        const c = await res.json();
        setCurso(c);
        
        const mres = await fetch(`/api/lms/modulos?cursoId=${cursoId}`);
        setModules(await mres.json());
      } catch (err) {
        console.error("Failed to load course content", err);
      }
    })();
  }, [cursoId]);

  const enroll = async () => {
    if (!user || !user.username) {
        alert("Necesitas estar logueado para inscribirte");
        return;
    }
    const res = await fetch("/api/lms/enroll", { method: "POST", headers:{'Content-Type':'application/json'}, body: JSON.stringify({ courseId: cursoId, candidateId: user.username })});
    const data = await res.json();
    alert("Inscrito: " + JSON.stringify(data));
  };

  if (!curso) return <div className="p-6">Cargando curso...</div>;

  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl font-bold">{curso?.titulo}</CardTitle>
          <CardDescription>{curso?.descripcion}</CardDescription>
        </CardHeader>
        <CardContent>
            <Button className="mt-3" onClick={enroll}>Inscribirme</Button>

            <div className="mt-6 space-y-3">
                <h3 className="font-semibold text-lg">Módulos del Curso</h3>
                {modules.map(m => (
                <div key={m.id} className="p-4 border rounded-lg flex justify-between items-center">
                    <div>
                        <div className="font-semibold">{m.titulo}</div>
                        <div className="text-sm text-muted-foreground">{m.content_type}</div>
                    </div>
                    <div>
                        <Link href={`/lms/module/${m.id}`} passHref>
                           <Button>Abrir Módulo</Button>
                        </Link>
                    </div>
                </div>
                ))}
                 {modules.length === 0 && <p className="text-muted-foreground text-center py-4">No hay módulos disponibles.</p>}
            </div>
        </CardContent>
      </Card>
    </div>
  );
}
