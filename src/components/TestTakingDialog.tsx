
"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Send, AlertTriangle } from "lucide-react";
import { getTestTemplate } from "@/services/testTemplates";
import type { AssignedTest, TestTemplate } from "@/services/testTemplates";
import { Label } from "./ui/label";
import { Input } from "./ui/input";
import { RadioGroup, RadioGroupItem } from "./ui/radio-group";
import { Alert, AlertTitle, AlertDescription } from "./ui/alert";
import { Separator } from "./ui/separator";


interface TestTakingDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    testData: AssignedTest | null;
    onSubmit: (testId: string, answers: any) => void;
    isSubmitting: boolean;
}

export function TestTakingDialog({ open, onOpenChange, testData, onSubmit, isSubmitting }: TestTakingDialogProps) {
    if (!testData) return null;

    const [answers, setAnswers] = React.useState<Record<string, any>>({});
    const [template, setTemplate] = React.useState<TestTemplate | null>(null);
    const [loadingTemplate, setLoadingTemplate] = React.useState(false);
    const [error, setError] = React.useState<string | null>(null);

    React.useEffect(() => {
        if (open && testData) {
            setLoadingTemplate(true);
            setError(null);
            setTemplate(null);
            setAnswers({});
            
            getTestTemplate(testData.id)
                .then(data => {
                    if (data) {
                        setTemplate(data);
                    } else {
                        setError("No se pudo encontrar la plantilla para este test.");
                    }
                })
                .catch(() => setError("Error al cargar las preguntas del test."))
                .finally(() => setLoadingTemplate(false));
        }
    }, [open, testData]);

    const handleSubmit = () => {
        onSubmit(testData.id, answers);
    };
    
    const handleInputChange = (questionId: string, value: string) => {
        setAnswers(prev => ({ ...prev, [questionId]: value }));
    }

    const groupedQuestions = React.useMemo(() => {
        if (!template) return {};
        return template.questions.reduce((acc, q) => {
            const groupKey = q.dimension || q.subscale || "Preguntas Generales";
            if (!acc[groupKey]) {
                acc[groupKey] = [];
            }
            acc[groupKey].push(q);
            return acc;
        }, {} as Record<string, typeof template.questions>);
    }, [template]);

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-2xl">
                <DialogHeader>
                    <DialogTitle>{testData.name}</DialogTitle>
                    <DialogDescription>
                        {template?.description || "Lee atentamente las preguntas y responde."}
                    </DialogDescription>
                </DialogHeader>
                <div className="py-4 space-y-6 max-h-[60vh] overflow-y-auto pr-4">
                    {loadingTemplate && <div className="flex justify-center items-center h-48"><Loader2 className="h-8 w-8 animate-spin"/></div>}
                    {error && (
                         <Alert variant="destructive">
                            <AlertTriangle className="h-4 w-4" />
                            <AlertTitle>Error</AlertTitle>
                            <AlertDescription>{error}</AlertDescription>
                        </Alert>
                    )}
                    {template && Object.entries(groupedQuestions).map(([groupName, questions]) => (
                        <div key={groupName}>
                            <h3 className="text-md font-semibold mb-3 border-b pb-2">{groupName}</h3>
                             {questions.map(q => (
                                <div key={q.id} className="space-y-2 mb-6">
                                    <Label htmlFor={q.id}>{q.label} {q.required && <span className="text-destructive">*</span>}</Label>
                                    {q.type === 'likert' ? (
                                        <RadioGroup onValueChange={(value) => handleInputChange(q.id, value)} className="flex items-center justify-between pt-2">
                                            <div className="flex flex-col items-center"><Label htmlFor={`${q.id}-1`}>1</Label><RadioGroupItem value="1" id={`${q.id}-1`}/></div>
                                            <div className="flex flex-col items-center"><Label htmlFor={`${q.id}-2`}>2</Label><RadioGroupItem value="2" id={`${q.id}-2`}/></div>
                                            <div className="flex flex-col items-center"><Label htmlFor={`${q.id}-3`}>3</Label><RadioGroupItem value="3" id={`${q.id}-3`}/></div>
                                            <div className="flex flex-col items-center"><Label htmlFor={`${q.id}-4`}>4</Label><RadioGroupItem value="4" id={`${q.id}-4`}/></div>
                                            <div className="flex flex-col items-center"><Label htmlFor={`${q.id}-5`}>5</Label><RadioGroupItem value="5" id={`${q.id}-5`}/></div>
                                        </RadioGroup>
                                    ) : q.type === 'textarea' ? (
                                        <Textarea id={q.id} onChange={(e) => handleInputChange(q.id, e.target.value)} />
                                    ) : q.type === 'radio' ? (
                                        <RadioGroup onValueChange={(value) => handleInputChange(q.id, value)} className="flex flex-col space-y-1">
                                            {(q.options || []).map(opt => (
                                                <div key={opt} className="flex items-center space-x-3 space-y-0">
                                                    <RadioGroupItem value={opt} id={`${q.id}-${opt}`} />
                                                    <Label htmlFor={`${q.id}-${opt}`} className="font-normal">{opt}</Label>
                                                </div>
                                            ))}
                                        </RadioGroup>
                                    ) : (
                                        <Input id={q.id} type={q.type} onChange={(e) => handleInputChange(q.id, e.target.value)} />
                                    )}
                                </div>
                            ))}
                        </div>
                    ))}
                </div>
                <DialogFooter>
                    <Button type="button" variant="ghost" onClick={() => onOpenChange(false)} disabled={isSubmitting}>
                        Cancelar
                    </Button>
                    <Button type="button" onClick={handleSubmit} disabled={isSubmitting || loadingTemplate || !!error}>
                        {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin"/>}
                        <Send className="mr-2 h-4 w-4" />
                        Finalizar y Enviar
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
