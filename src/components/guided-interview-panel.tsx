
"use client";

import * as React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter
} from "@/components/ui/dialog";
import { Button } from "./ui/button";
import { Textarea } from "./ui/textarea";
import { ScrollArea } from "./ui/scroll-area";
import { Badge } from "./ui/badge";
import { Loader2, Mic, ThumbsUp, ThumbsDown, Bot, Square, CheckSquare } from "lucide-react";
import { analyzeTranscript, type InterviewResult, type InterviewData } from "@/services/entrevistas";

const interviewQuestions = [
    "Háblame de tu experiencia en ventas o atención al cliente.",
    "¿Por qué te interesa trabajar en un call center?",
    "¿Cómo manejas una situación con un cliente enfadado o difícil?",
    "¿Qué conoces de nuestra empresa o de los productos que vendemos?",
    "¿Cuáles son tus expectativas salariales?",
    "¿Tienes disponibilidad horaria completa, incluyendo fines de semana?",
    "Describe una situación en la que tuviste que aprender a usar un software nuevo rápidamente.",
    "¿Cómo te organizas para cumplir con tus objetivos de venta diarios o semanales?",
    "¿Qué te motiva a dar lo mejor de ti en el trabajo cada día?",
    "¿Tienes alguna pregunta para nosotros?"
];

interface GuidedInterviewPanelProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    interviewData: InterviewData | null;
    onInterviewComplete: (result: InterviewResult) => void;
}

export function GuidedInterviewPanel({ open, onOpenChange, interviewData, onInterviewComplete }: GuidedInterviewPanelProps) {
    const [transcript, setTranscript] = React.useState("");
    const [analysis, setAnalysis] = React.useState<InterviewResult | null>(null);
    const [isLoading, setIsLoading] = React.useState(false);
    const [checkedQuestions, setCheckedQuestions] = React.useState<boolean[]>(Array(interviewQuestions.length).fill(false));

    React.useEffect(() => {
        // Reset state when dialog opens
        if (open) {
            setTranscript("");
            setAnalysis(null);
            setIsLoading(false);
            setCheckedQuestions(Array(interviewQuestions.length).fill(false));
        }
    }, [open]);

    const handleTranscriptChange = async (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        const newTranscript = e.target.value;
        setTranscript(newTranscript);

        if (newTranscript.length % 20 === 0 && newTranscript.length > 0) {
            setIsLoading(true);
            const result = await analyzeTranscript(newTranscript);
            setAnalysis(result);
            setIsLoading(false);
        }
    };
    
    const handleCheckboxChange = (index: number) => {
        const newChecked = [...checkedQuestions];
        newChecked[index] = !newChecked[index];
        setCheckedQuestions(newChecked);
    }

    const handleCompleteInterview = () => {
        if (analysis) {
            onInterviewComplete(analysis);
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-4xl h-[90vh] flex flex-col">
                <DialogHeader>
                    <DialogTitle>Entrevista Telefónica Guiada: {interviewData?.candidateName}</DialogTitle>
                    <DialogDescription>
                        Sigue el guion de preguntas y anota (o pega) la transcripción de la llamada. La IA analizará la conversación en tiempo real.
                    </DialogDescription>
                </DialogHeader>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 flex-1 min-h-0">
                    {/* Script Section */}
                    <div className="flex flex-col">
                        <h3 className="text-lg font-semibold mb-2">Guion de Preguntas</h3>
                        <ScrollArea className="flex-1 pr-4 border rounded-md p-4">
                            <ul className="space-y-4">
                                {interviewQuestions.map((q, index) => (
                                    <li key={index} className="flex items-start gap-3">
                                        <button onClick={() => handleCheckboxChange(index)} className="mt-1">
                                            {checkedQuestions[index] ? <CheckSquare className="h-5 w-5 text-primary" /> : <Square className="h-5 w-5 text-muted-foreground" />}
                                        </button>
                                        <span className={checkedQuestions[index] ? 'text-muted-foreground line-through' : ''}>
                                            {q}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        </ScrollArea>
                    </div>

                    {/* Transcript and Analysis Section */}
                    <div className="flex flex-col">
                         <h3 className="text-lg font-semibold mb-2 flex items-center gap-2">
                           <Mic className="h-5 w-5"/> Transcripción y Análisis IA
                         </h3>
                         <Textarea
                            placeholder="Pega aquí la transcripción de la llamada o escribe las respuestas del candidato..."
                            className="min-h-[250px] flex-1"
                            value={transcript}
                            onChange={handleTranscriptChange}
                         />
                         <div className="mt-4 p-4 border rounded-md">
                            <h4 className="font-semibold mb-3 flex items-center gap-2">
                                <Bot className="h-5 w-5 text-primary" />
                                Puntuación Automática
                                {isLoading && <Loader2 className="h-4 w-4 animate-spin"/>}
                            </h4>
                            <div className="flex justify-around text-center">
                                <div className="flex items-center gap-2">
                                    <ThumbsUp className="h-6 w-6 text-green-500" />
                                    <div>
                                        <p className="text-2xl font-bold">{analysis?.affirmations ?? 0}</p>
                                        <p className="text-xs text-muted-foreground">Afirmativas</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <ThumbsDown className="h-6 w-6 text-red-500" />
                                    <div>
                                        <p className="text-2xl font-bold">{analysis?.negations ?? 0}</p>
                                        <p className="text-xs text-muted-foreground">Negativas</p>
                                    </div>
                                </div>
                            </div>
                            <div className="mt-4">
                                <p className="text-sm font-semibold">Palabras Clave Detectadas:</p>
                                <div className="flex flex-wrap gap-2 mt-1">
                                    {(analysis?.keywords ?? []).map(kw => <Badge key={kw}>{kw}</Badge>)}
                                    {analysis && analysis.keywords.length === 0 && <p className="text-xs text-muted-foreground">Ninguna</p>}
                                </div>
                            </div>
                         </div>
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="ghost" onClick={() => onOpenChange(false)}>Cancelar</Button>
                    <Button onClick={handleCompleteInterview} disabled={!analysis}>Finalizar y Guardar Entrevista</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
