
// frontend/src/components/CandidatePanel.jsx
import React, { useEffect, useState } from 'react';
import { fetchCandidateResults, fetchCandidateSummary, fetchCandidateTestAnswers } from '../services/api';
import { getCallsForCandidate, analyzeCall } from '../services/vicidialIntegration';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/card';
import { Progress } from '../components/ui/progress';
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '../components/ui/table';
import { ResponsiveContainer, Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import { Button } from './ui/button';
import { AnswersViewDialog } from './AnswersViewDialog';
import TestsSelector from './TestsSelector.tsx';

export default function CandidatePanel({ candidateId }) {
  const [tests, setTests] = useState([]);
  const [summary, setSummary] = useState(null);
  const [calls, setCalls] = useState([]);
  const [answersToShow, setAnswersToShow] = useState([]);
  const [isAnswersDialogOpen, setIsAnswersDialogOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setLoading(true);
      
      const testsPromise = fetchCandidateResults(candidateId);
      const summaryPromise = fetchCandidateSummary(candidateId);
      const callsPromise = getCallsForCandidate(candidateId).then(callsData => 
        Promise.all(callsData.map(call => analyzeCall(call, {
            requiredWords: ["hola", "gracias", "adios"],
            forbiddenWords: ["malo", "error"],
            minDuration: 60
        }).then(analysis => ({...call, analysis}))))
      );

      const [res, sum, callsData] = await Promise.all([testsPromise, summaryPromise, callsPromise]);

      setTests(res.tests || []);
      setSummary(sum.summary || {});
      setCalls(callsData || []);
      setLoading(false);
    }
    load();
  }, [candidateId]);

  const viewAnswers = async (test) => {
    // Usamos el `template_id` para buscar las preguntas correctas.
    // En nuestra simulación, el `template_id` coincide con el slug del test (ej: 'test-bigfive').
    const ans = await fetchCandidateTestAnswers(test.template_id); 
    setAnswersToShow(ans);
    setIsAnswersDialogOpen(true);
  };

  // prepare data for charts
  const barData = tests.map(t => ({
    name: t.template_name,
    score: Number(t.score || 0),
    time: Number(t.total_seconds || 0)
  }));

  // Example radar data: derive from raw_result if present (requires normalized structure)
  const radarData = [
    // this is example; adjust according to your stored dimensions
    { subject: 'Comunicación', A: 80 },
    { subject: 'Resiliencia', A: 70 },
    { subject: 'Cognitivo', A: 75 },
    { subject: 'Empatía', A: 65 },
    { subject: 'Procedimental', A: 72 }
  ];

  if (loading) return <div className="p-4">Cargando...</div>;
  if (!summary) return <div className="p-4">No se encontraron datos para este candidato.</div>;

  return (
    <>
      <div className="space-y-6 p-4">
        <Card>
          <CardHeader><CardTitle>Resumen del candidato</CardTitle></CardHeader>
          <CardContent>
            <p>Media de score: {summary.avg_score ? Number(summary.avg_score).toFixed(2) : '-'}</p>
            <p>Tiempo medio (s): {summary.avg_seconds ? Number(summary.avg_seconds).toFixed(0) : '-'}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Asignar Nuevos Tests</CardTitle></CardHeader>
          <CardContent>
            <TestsSelector candidateId={candidateId} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Tests realizados</CardTitle></CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow><TableHead>Test</TableHead><TableHead>Score (%)</TableHead><TableHead>Tiempo (s)</TableHead><TableHead>Acciones</TableHead></TableRow>
              </TableHeader>
              <TableBody>
                {tests.map(t => (
                  <TableRow key={t.id}>
                    <TableCell>{t.template_name}</TableCell>
                    <TableCell>{Number(t.score || 0).toFixed(1)}</TableCell>
                    <TableCell>{t.total_seconds || 0}</TableCell>
                    <TableCell>
                      <Button variant="outline" size="sm" onClick={() => viewAnswers(t)}>
                        Ver respuestas
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
        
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

        <Card>
            <CardHeader><CardTitle>Comparativa Score / Tiempo</CardTitle></CardHeader>
            <CardContent style={{ height: 300 }}>
                <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData}>
                    <XAxis dataKey="name" />
                    <YAxis yAxisId="left" orientation="left" />
                    <YAxis yAxisId="right" orientation="right" />
                    <Tooltip />
                    <Legend />
                    <Bar yAxisId="left" dataKey="score" name="Score (%)" fill="#3b82f6" />
                    <Bar yAxisId="right" dataKey="time" name="Tiempo (s)" fill="#10b981" />
                </BarChart>
                </ResponsiveContainer>
            </CardContent>
        </Card>

        <Card>
            <CardHeader><CardTitle>Perfil (Radar)</CardTitle></CardHeader>
            <CardContent style={{ height: 300 }}>
                <ResponsiveContainer width="100%" height="100%">
                <RadarChart outerRadius={80} data={radarData}>
                    <PolarGrid />
                    <PolarAngleAxis dataKey="subject" />
                    <PolarRadiusAxis angle={30} domain={[0,100]} />
                    <Radar name="Perfil" dataKey="A" stroke="#8884d8" fill="#8884d8" fillOpacity={0.6} />
                    <Legend />
                </RadarChart>
                </ResponsiveContainer>
            </CardContent>
        </Card>
      </div>
      <AnswersViewDialog 
        open={isAnswersDialogOpen} 
        onOpenChange={setIsAnswersDialogOpen} 
        answers={answersToShow} 
      />
    </>
  );
}
