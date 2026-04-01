
"use client";

import React, { useEffect, useState } from "react";
import { getCandidateTests, submitTestAnswer, type AssignedTest } from "@/services/recruitment";
import { getCallsForCandidate, analyzeCall, type CallRecord } from "@/services/vicidialIntegration";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from "@/components/ui/table";
import { Loader2 } from "lucide-react";
import { TestTakingDialog } from "./TestTakingDialog";
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);


export default function CandidateTrialDashboard({ candidateId }: { candidateId: string }) {
  const { toast } = useToast();
  const [tests, setTests] = useState<AssignedTest[]>([]);
  const [loadingTests, setLoadingTests] = useState(true);
  const [calls, setCalls] = useState<(CallRecord & { analysis: any })[]>([]);
  const [loadingCalls, setLoadingCalls] = useState(true);
  const [progress, setProgress] = useState(0);
  const [savingAnswer, setSavingAnswer] = useState(false);
  const [isTestDialogOpen, setIsTestDialogOpen] = useState(false);
  const [currentTest, setCurrentTest] = useState<AssignedTest | null>(null);

  useEffect(() => {
    async function loadData() {
      setLoadingTests(true);
      setLoadingCalls(true);
      try {
        const testsData = await getCandidateTests(candidateId);
        setTests(testsData);
      } catch (e) {
        toast({ variant: "destructive", title: "Error", description: "No se pudieron cargar los tests" });
      } finally {
        setLoadingTests(false);
      }

      try {
        const callsData = await getCallsForCandidate(candidateId);
        const analyzedCalls = await Promise.all(callsData.map(call => analyzeCall(call, {
          requiredWords: ["hola", "gracias", "adios"],
          forbiddenWords: ["malo", "error"],
          minDuration: 60
        })));
        setCalls(analyzedCalls.map((analysis, i) => ({ ...callsData[i], analysis })));
      } catch (e) {
        toast({ variant: "destructive", title: "Error", description: "No se pudieron cargar las llamadas" });
      } finally {
        setLoadingCalls(false);
      }
    }
    if (candidateId) {
        loadData();
    }
  }, [candidateId, toast]);

  useEffect(() => {
    if (tests.length > 0) {
      const completedTests = tests.filter(t => t.status === "Completado");
      setProgress(Math.floor((completedTests.length / tests.length) * 100));
    }
  }, [tests]);

  const handleStartTest = (test: AssignedTest) => {
    setCurrentTest(test);
    setIsTestDialogOpen(true);
  }

  const handleSubmitTest = async (testId: string, answers: any) => {
    setSavingAnswer(true);
    try {
      await submitTestAnswer(candidateId, testId, answers);
      toast({ title: "Test Enviado", description: "Tus respuestas han sido registradas correctamente." });
      // Re-fetch tests to get updated status and scores
      const testsData = await getCandidateTests(candidateId);
      setTests(testsData);
      setIsTestDialogOpen(false);
      setCurrentTest(null);
    } catch (e) {
      toast({ variant: "destructive", title: "Error", description: "No se pudo guardar la respuesta del test." });
    } finally {
      setSavingAnswer(false);
    }
  };
  
  const getLatestTestResultDetails = () => {
    const completedTests = tests.filter(t => t.status === 'Completado' && t.resultDetails);
    return completedTests.length > 0 ? completedTests[completedTests.length - 1].resultDetails : [];
  }
  
  const testResultDetails = getLatestTestResultDetails();

  if (loadingTests || loadingCalls) {
    return <div className="flex justify-center items-center p-4"><Loader2 className="animate-spin h-6 w-6" /></div>;
  }

  return (
    <>
    <div className="space-y-6 p-4 md:p-6">
      <Card>
        <CardHeader>
          <CardTitle>Progreso Personal en Evaluaciones</CardTitle>
        </CardHeader>
        <CardContent>
          <Progress value={progress} className="mb-2" />
          <p className="text-sm text-muted-foreground">{progress}% completado</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Tests Asignados</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          {tests.length > 0 ? tests.map(test => (
            <div key={test.id} className="flex justify-between items-center border p-2 rounded">
              <div>
                <p className="font-medium">{test.name}</p>
                <p className="text-sm text-muted-foreground">{test.status} {test.score && `(Puntuación: ${test.score.toFixed(2)}%)`}</p>
              </div>
              {test.status !== "Completado" && (
                <Button size="sm" onClick={() => handleStartTest(test)} disabled={savingAnswer}>
                  {savingAnswer ? <Loader2 className="animate-spin h-4 w-4 mr-2" /> : null}
                  Iniciar/Reanudar
                </Button>
              )}
            </div>
          )) : (
            <p className="text-sm text-muted-foreground text-center">No tienes tests asignados en este momento.</p>
          )}
        </CardContent>
      </Card>
      
      {testResultDetails.length > 0 && (
         <Card>
            <CardHeader><CardTitle>Resultados del Último Test de Personalidad</CardTitle></CardHeader>
            <CardContent>
              <Bar
                data={{
                  labels: testResultDetails.map((r: any) => r.dimension),
                  datasets: [{
                    label: 'Puntuación (1-5)',
                    data: testResultDetails.map((r: any) => r.score),
                    backgroundColor: 'rgba(54, 162, 235, 0.6)',
                    borderColor: 'rgba(54, 162, 235, 1)',
                    borderWidth: 1,
                  }],
                }}
                options={{
                  scales: { y: { beginAtZero: true, max: 5 } },
                  plugins: { legend: { display: false } },
                }}
              />
            </CardContent>
          </Card>
      )}

      <Card>
        <CardHeader><CardTitle>Historial de Llamadas y Análisis</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Fecha</TableHead>
                <TableHead>Duración</TableHead>
                <TableHead>Score IA</TableHead>
                <TableHead>Sentimiento Vendedor</TableHead>
                <TableHead>Sentimiento Cliente</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {calls.map(call => (
                <TableRow key={call.id}>
                  <TableCell>{new Date(call.startTime).toLocaleString()}</TableCell>
                  <TableCell>{call.duration}s</TableCell>
                  <TableCell>{call.analysis.score}</TableCell>
                  <TableCell>{call.analysis.sentiment.vendedor}</TableCell>
                  <TableCell>{call.analysis.sentiment.cliente}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
    <TestTakingDialog 
        open={isTestDialogOpen}
        onOpenChange={setIsTestDialogOpen}
        testData={currentTest}
        onSubmit={handleSubmitTest}
        isSubmitting={savingAnswer}
    />
    </>
  );
}
