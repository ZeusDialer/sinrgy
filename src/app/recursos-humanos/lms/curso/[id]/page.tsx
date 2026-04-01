// src/app/recursos-humanos/lms/curso/[id]/page.tsx
"use client";
import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";

export default function CursoManager() {
  const params = useParams();
  const cursoId = Number(params.id);

  const [curso, setCurso] = useState<any>(null);
  const [modules, setModules] = useState<any[]>([]);

  const [modTitle, setModTitle] = useState("");
  const [modContent, setModContent] = useState("");

  const [quizTitle, setQuizTitle] = useState("");
  const [selectedModuleForQuiz, setSelectedModuleForQuiz] = useState<number | null>(null);

  useEffect(()=> {
    if (!cursoId) return;
    (async ()=> {
      try {
        const cursoRes = await fetch(`/api/lms/cursos/${cursoId}`);
        const cursoData = await cursoRes.json();
        setCurso(cursoData);

        const modulesRes = await fetch(`/api/lms/modulos?cursoId=${cursoId}`);
        const modulesData = await modulesRes.json();
        setModules(modulesData);
      } catch (error) {
        console.error("Failed to load course data", error);
      }
    })();
  }, [cursoId]);

  const addModule = async () => {
    await fetch("/api/lms/modulos", { method: "POST", headers:{'Content-Type':'application/json'}, body: JSON.stringify({ curso_id: cursoId, titulo: modTitle, content_type: 'TEXT', content_url: modContent, position: modules.length+1 })});
    setModTitle(""); setModContent("");
    const mres = await fetch(`/api/lms/modulos?cursoId=${cursoId}`);
    setModules(await mres.json());
  };

  const createQuiz = async () => {
    if (!selectedModuleForQuiz) {
        alert("Por favor, selecciona un módulo para el quiz.");
        return;
    }
    const r = await fetch("/api/lms/quizzes", { method: "POST", headers:{'Content-Type':'application/json'}, body: JSON.stringify({ modulo_id: selectedModuleForQuiz, title: quizTitle, passing_score: 70 })});
    const created = await r.json();
    setQuizTitle("");
    alert("Quiz creado ID: " + created.id);
  };
  
  if (!curso) return <div className="p-6">Cargando...</div>

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">Gestión Curso: {curso?.titulo}</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
            <CardHeader>
                <CardTitle>Módulos del Curso</CardTitle>
                <CardDescription>Estos son los módulos que componen el curso.</CardDescription>
            </CardHeader>
            <CardContent>
                {modules.length > 0 ? (
                    <ul className="list-disc pl-5 space-y-1">
                        {modules.map(m => (<li key={m.id}>{m.titulo} (ID: {m.id})</li>))}
                    </ul>
                ): <p className="text-muted-foreground">No hay módulos</p>}
            </CardContent>
        </Card>
        
        <Card>
            <CardHeader>
                <CardTitle>Añadir Nuevo Módulo</CardTitle>
            </CardHeader>
             <CardContent className="space-y-4">
                <Input placeholder="Título del módulo" value={modTitle} onChange={(e)=>setModTitle(e.target.value)} />
                <Textarea placeholder="Contenido (texto o url a video/pdf)" value={modContent} onChange={(e)=>setModContent(e.target.value)} />
                <Button onClick={addModule}>Añadir Módulo</Button>
            </CardContent>
        </Card>
      </div>

       <Card>
        <CardHeader>
            <CardTitle>Gestión de Quizzes</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
            <div>
                <label className="font-semibold block mb-2">Crear Nuevo Quiz</label>
                 <Input className="mb-2" placeholder="Título del quiz" value={quizTitle} onChange={(e)=>setQuizTitle(e.target.value)} />
                <div className="flex gap-2 flex-wrap">
                  <p className="w-full text-sm text-muted-foreground">Asignar a módulo:</p>
                  {modules.map(m => (
                    <Button key={m.id} variant={selectedModuleForQuiz === m.id ? 'default' : 'outline'} onClick={()=>setSelectedModuleForQuiz(m.id)}>{m.titulo}</Button>
                  ))}
                </div>
                 <Button className="mt-4" onClick={createQuiz} disabled={!selectedModuleForQuiz || !quizTitle}>Crear Quiz</Button>
            </div>
            {/* Aquí iría la sección para añadir preguntas a un quiz existente */}
        </CardContent>
      </Card>

    </div>
  );
}
