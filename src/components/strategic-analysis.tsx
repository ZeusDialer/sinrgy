
"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { BrainCircuit, Loader2, DollarSign, BarChart, Sparkles } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { runStrategicAnalysis, type StrategicAnalysisOutput } from "@/ai/flows/strategic-analysis-flow";
import { runFinancialAnalysis, type FinancialAnalysisOutput } from "@/ai/flows/financial-analysis-flow";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription, AlertTitle } from "./ui/alert";


// Mock Data for demonstration
const mockSalesTrend = [
    { month: 'Junio', sales: 120, churn: 10 },
    { month: 'Julio', sales: 150, churn: 18 },
    { month: 'Agosto', sales: 180, churn: 25 },
];

const mockAgentPerformance = [
    { name: 'Juan Pérez', sales: 60, profitability: 1200 },
    { name: 'Ana López', sales: 80, profitability: 2500 },
    { name: 'Carlos García', sales: 40, profitability: 500 },
];

const mockFinancialData = {
    revenue: 25000,
    expenses: [
        { category: 'Nóminas', amount: 12000 },
        { category: 'Marketing', amount: 4000 },
        { category: 'Licencias Zeus/Software', amount: 2500 },
        { category: 'Oficina y Suministros', amount: 1500 },
    ],
    cac: 85, // Coste de Adquisición de Cliente
    ltv: 450, // Valor de Vida del Cliente
};


export function StrategicAnalysis() {
    const { toast } = useToast();
    const [businessContext, setBusinessContext] = React.useState("Somos una empresa de call center en crecimiento, especializada en la venta de servicios energéticos y de telefonía. Nuestro objetivo principal este trimestre es aumentar la rentabilidad neta en un 15% mientras reducimos la tasa de bajas (churn) por debajo del 10%.");
    const [isLoading, setIsLoading] = React.useState(false);
    const [analysisResult, setAnalysisResult] = React.useState<StrategicAnalysisOutput | null>(null);
    const [financialResult, setFinancialResult] = React.useState<FinancialAnalysisOutput | null>(null);
    const [activeTab, setActiveTab] = React.useState("performance");

    const handleRunAnalysis = async () => {
        setIsLoading(true);
        setAnalysisResult(null);
        setFinancialResult(null);
        
        try {
            if (activeTab === "performance") {
                const result = await runStrategicAnalysis({
                    businessDescription: businessContext,
                    salesTrend: mockSalesTrend,
                    agentPerformance: mockAgentPerformance,
                });
                setAnalysisResult(result);
            } else {
                 const result = await runFinancialAnalysis(mockFinancialData);
                 setFinancialResult(result);
            }
            toast({
                title: "Análisis Completado",
                description: `La IA ha finalizado el análisis de ${activeTab === 'performance' ? 'rendimiento' : 'finanzas'}.`,
            });
        } catch (error) {
            console.error("Error running analysis:", error);
            toast({
                variant: "destructive",
                title: "Error de IA",
                description: "No se pudo completar el análisis. Por favor, inténtalo de nuevo.",
            });
        } finally {
            setIsLoading(false);
        }
    };
    
    const renderAnalysisResult = (result: StrategicAnalysisOutput | FinancialAnalysisOutput | null) => {
        if (!result) return null;
        
        const isFinancial = 'financialDiagnosis' in result;

        return (
            <div className="space-y-4">
                 <div>
                    <h4 className="font-semibold text-primary">Observaciones Clave</h4>
                    <ul className="list-disc pl-5 text-sm text-muted-foreground">
                        {(isFinancial ? result.financialDiagnosis : result.keyObservations).map((item: string, index: number) => (
                            <li key={index}>{item}</li>
                        ))}
                    </ul>
                </div>
                <div>
                    <h4 className="font-semibold text-primary">Áreas de Optimización</h4>
                    <div className="space-y-3">
                         {(isFinancial ? result.costOptimizationAreas : result.improvementAreas).map((item: any, index: number) => (
                            <Alert key={index}>
                                <Sparkles className="h-4 w-4" />
                                <AlertTitle>{item.area || item.strategy}</AlertTitle>
                                <AlertDescription>
                                    {item.suggestion || item.recommendation}
                                     {/* Aquí se podría añadir lógica para mostrar un botón de "Implementar" si la sugerencia es accionable */}
                                </AlertDescription>
                            </Alert>
                        ))}
                    </div>
                </div>
                {result.forecastsAndOpportunities && result.forecastsAndOpportunities.length > 0 && (
                     <div>
                        <h4 className="font-semibold text-primary">Previsiones y Oportunidades</h4>
                        <div className="space-y-3">
                            {result.forecastsAndOpportunities.map((item: any, index: number) => (
                               <Alert key={index} variant={item.type === 'Forecast' ? 'destructive' : 'default'}>
                                    <AlertTitle className="flex items-center gap-2">{item.type}: {item.prediction}</AlertTitle>
                                    <AlertDescription>{item.recommendation}</AlertDescription>
                                </Alert>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        )
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <BrainCircuit className="h-6 w-6 text-primary"/>
                    Asesor Estratégico de IA
                </CardTitle>
                <CardDescription>
                    Describe tu objetivo de negocio y la IA analizará los datos de rendimiento y financieros para darte un plan de acción.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div>
                    <Label htmlFor="business-context">Contexto u Objetivo de Negocio</Label>
                    <Textarea 
                        id="business-context" 
                        value={businessContext}
                        onChange={(e) => setBusinessContext(e.target.value)}
                        placeholder="Ej: Aumentar la rentabilidad neta en un 15% este trimestre..."
                        rows={3}
                    />
                </div>
                
                 <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                    <TabsList className="grid w-full grid-cols-2">
                        <TabsTrigger value="performance"><BarChart className="mr-2 h-4 w-4"/>Análisis de Rendimiento</TabsTrigger>
                        <TabsTrigger value="financial"><DollarSign className="mr-2 h-4 w-4"/>Análisis Financiero</TabsTrigger>
                    </TabsList>
                </Tabs>

                <Button onClick={handleRunAnalysis} disabled={isLoading} className="w-full">
                    {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <Sparkles className="mr-2 h-4 w-4"/>}
                    {isLoading ? 'Analizando...' : `Ejecutar Análisis ${activeTab === 'performance' ? 'de Rendimiento' : 'Financiero'}`}
                </Button>

                {analysisResult && activeTab === 'performance' && renderAnalysisResult(analysisResult)}
                {financialResult && activeTab === 'financial' && renderAnalysisResult(financialResult)}

            </CardContent>
        </Card>
    );
}
