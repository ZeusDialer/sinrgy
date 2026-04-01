// src/app/lms/module/[id]/page.tsx
"use client";
import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { useAuth } from "@/context/auth-context";

function YouTubeEmbed({ url }: { url: string }) {
    const videoId = url.split('v=')[1]?.split('&')[0] || url.split('/').pop();
    return (
        <div className="aspect-video w-full">
            <iframe
                width="100%"
                height="100%"
                src={`https://www.youtube.com/embed/${videoId}`}
                title="YouTube video player"
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
            ></iframe>
        </div>
    );
}

export default function ModulePlayer() {
  const params = useParams();
  const { user } = useAuth();
  const router = useRouter();
  const moduleId = Number(params.id);
  const [module, setModule] = useState<any>(null);
  const [quizzesInModule, setQuizzes] = useState<any[]>([]);

  useEffect(()=> {
    if (!moduleId) return;
    (async ()=> {
       try {
            // This is inefficient, in a real app you'd have an endpoint `/api/lms/modules/[id]`
            const allCursosRes = await fetch("/api/lms/cursos");
            const cursos = await allCursosRes.json();
            let foundModule = null;
            for (const c of cursos) {
                const mres = await fetch(`/api/lms/modulos?cursoId=${c.id}`);
                const mods = await mres.json();
                const f = mods.find((x:any)=>x.id===moduleId);
                if (f) { foundModule = f; break; }
            }
            setModule(foundModule);

            const qres = await fetch(`/api/lms/quizzes?moduloId=${moduleId}`);
            setQuizzes(await qres.json());
       } catch(error) {
           console.error("Failed to load module", error);
       }
    })();
  }, [moduleId]);

  const startQuiz = async (quizId:number) => {
    if (!user) {
        alert("Necesitas estar logueado para iniciar un quiz");
        return;
    }
    const r = await fetch("/api/lms/attempts", { method: "POST", headers:{'Content-Type':'application/json'}, body: JSON.stringify({ quizId, candidateId: user.username })});
    const data = await r.json();
    localStorage.setItem("current_quiz_questions", JSON.stringify(data.quiz.questions || []));
    router.push(`/lms/quiz/${data.attemptId}`);
  };

  if (!module) return <div className="p-6">Cargando módulo...</div>;
  
  const renderContent = () => {
    if (!module.content_url) {
        return <p className="text-muted-foreground">Este módulo no tiene contenido.</p>;
    }

    switch (module.content_type) {
      case 'VIDEO':
        if (module.content_url.includes('youtube.com') || module.content_url.includes('youtu.be')) {
          return <YouTubeEmbed url={module.content_url} />;
        }
        return <video src={module.content_url} controls className="w-full rounded-md" />;
      case 'IMAGE':
        return <img src={module.content_url} alt={module.titulo} className="w-full rounded-md object-cover" />;
      case 'TEXT':
      default:
        return <div className="prose dark:prose-invert max-w-none p-4 bg-muted rounded-md">{module.content_url}</div>;
    }
  }

  return (
    <div className="p-6">
      <Card>
        <CardHeader>
            <CardTitle className="text-2xl font-bold">{module.titulo}</CardTitle>
        </CardHeader>
        <CardContent>
            <div className="mb-6">
                 {renderContent()}
            </div>

            <div className="mt-6">
                <h3 className="font-semibold text-lg">Quizzes Asociados</h3>
                {quizzesInModule.length === 0 && <div className="text-sm text-muted-foreground py-4">No hay quizzes para este módulo.</div>}
                {quizzesInModule.map((q:any)=>(
                <div key={q.id} className="p-3 border rounded my-2 flex justify-between items-center">
                    <div>
                        <p className="font-semibold">{q.title}</p>
                        <p className="text-sm text-muted-foreground">Puntuación para aprobar: {q.passing_score}%</p>
                    </div>
                    <div><Button onClick={()=>startQuiz(q.id)}>Iniciar Quiz</Button></div>
                </div>
                ))}
            </div>
        </CardContent>
      </Card>
    </div>
  );
}
