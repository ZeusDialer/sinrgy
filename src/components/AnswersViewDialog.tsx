
"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ScrollArea } from "./ui/scroll-area";
import { Badge } from "./ui/badge";

interface AnswersViewDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  answers: any[];
}

export function AnswersViewDialog({ open, onOpenChange, answers }: AnswersViewDialogProps) {
  if (!answers || answers.length === 0) return null;

  const testName = answers[0]?.template_name || "Respuestas del Test";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>{testName}</DialogTitle>
          <DialogDescription>
            Detalle de las respuestas proporcionadas por el candidato.
          </DialogDescription>
        </DialogHeader>
        <ScrollArea className="max-h-[60vh] pr-4">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Pregunta</TableHead>
                        <TableHead>Respuesta</TableHead>
                        <TableHead className="text-right">Puntos</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {answers.map((answer) => (
                        <TableRow key={answer.id}>
                            <TableCell className="font-medium">{answer.qtext || 'Pregunta no encontrada'}</TableCell>
                            <TableCell>
                                <Badge variant="outline">{answer.answer_text || answer.numeric_value}</Badge>
                            </TableCell>
                            <TableCell className="text-right">{Number(answer.points_awarded || 0).toFixed(2)}</TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
