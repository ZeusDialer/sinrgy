// src/app/lms/quiz/[attemptId]/page.tsx
"use client";
import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardContent, CardTitle, CardDescription } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function QuizRunnerPage() {
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const attemptId = Number(params.attemptId);
  
  const [questions, setQuestions] = useState<any[]>([]);
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(()=> {
    setLoading(true);
    const q = localStorage.getItem("current_quiz_questions");
    if (q) {
      setQuestions(JSON.parse(q));
    } else {
      toast({ variant: 'destructive', title: 'Error', description: 'No se pudieron cargar las preguntas del quiz.'});
    }
    setLoading(false);
  }, [attemptId, toast]);

  const handleChange = (qid:number, value:any, type: string) => {
    let payload = {};
    if (type === 'MULTIPLE_CHOICE') payload = { selected_index: Number(value) };
    else if (type === 'NUMERIC') payload = { numeric_value: Number(value) };
    else payload = { answer_text: value };

    setAnswers((a)=>({ ...a, [qid]: payload }));
  };

  const submit = async () => {
    setSubmitting(true);
    const payload = Object.keys(answers).map((k)=> {
      const qid = Number(k);
      return { question_id: qid, ...(answers[k]) };
    });
    
    try {
        const res = await fetch(`/api/lms/attempts/${attemptId}/submit`, { method: "POST", headers:{'Content-Type':'application/json'}, body: JSON.stringify({ answers: payload })});
        if (!res.ok) throw new Error("Submission failed");
        const data = await res.json();
        toast({
            title: `Quiz Enviado. Resultado: ${data.passed ? 'Aprobado' : 'No Aprobado'}`,
            description: `Tu puntuación ha sido de ${data.scorePercent}%.`
        });
        localStorage.removeItem("current_quiz_questions");
        router.push("/dashboard");
    } catch (err) {
         toast({ variant: 'destructive', title: 'Error', description: 'No se pudo enviar el test.'});
    } finally {
        setSubmitting(false);
    }
  };

  if (loading) return <div className="p-6">Cargando Quiz...</div>;
  if (!questions.length) return <div className="p-6">Error: No se pudieron cargar las preguntas. Asegúrate de iniciar el quiz desde el módulo del curso.</div>;

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-4">
      <h1 className="text-2xl font-bold">Responde el Quiz</h1>
      {questions.map((q:any)=>(
        <Card key={q.id}>
            <CardHeader>
                <CardTitle>{q.qtext}</CardTitle>
            </CardHeader>
            <CardContent>
                {q.qtype === "MULTIPLE_CHOICE" && q.options && (
                    <RadioGroup onValueChange={(val) => handleChange(q.id, val, q.qtype)}>
                        {q.options.map((opt:any, i:number)=>(
                            <div key={i} className="flex items-center space-x-2">
                                <RadioGroupItem value={String(i)} id={`q-${q.id}-opt-${i}`} />
                                <Label htmlFor={`q-${q.id}-opt-${i}`}>{opt.text}</Label>
                            </div>
                        ))}
                    </RadioGroup>
                )}
                {q.qtype === "NUMERIC" && <Input type="number" className="border p-1 mt-2" onChange={(e)=>handleChange(q.id, e.target.value, q.qtype)} />}
                {q.qtype === "OPEN" && <Textarea className="border p-2 mt-2 w-full" onChange={(e)=>handleChange(q.id, e.target.value, q.qtype)} />}
            </CardContent>
        </Card>
      ))}

      <div className="mt-4 flex justify-end">
        <Button onClick={submit} disabled={submitting}>
            {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin"/>}
            Enviar respuestas
        </Button>
      </div>
    </div>
  );
}
