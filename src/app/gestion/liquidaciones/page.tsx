
"use client";

import * as React from "react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import type { DateRange } from "react-day-picker";
import * as XLSX from 'xlsx';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Label } from "@/components/ui/label";
import { Calendar as CalendarIcon, UploadCloud, FileText, CheckCircle, XCircle, ArrowRight, Calculator, AlertCircle,ChevronDown, ChevronsUpDown, MoreHorizontal, Map, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { SettlementReviewDialog } from "@/components/settlement-review-dialog";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { Tour, TourStep } from "@/components/ui/tour";

// Mock Data
const providers = [
  { id: 'prov-1', name: 'Proveedor Logístico Principal' },
  { id: 'prov-2', name: 'Proveedor Material Embalaje' },
];

const mockSynergyAdmins = [
    { id: 'master-1', name: 'Admin General', agentCount: 15, monthlyFee: 299 },
    { id: 'master-2', name: 'Admin Equipo Sur', agentCount: 8, monthlyFee: 149 },
];

const mockProformaData = {
    totalSales: 15200.50,
    synergyFee: 760.03, // 5% fee
    totalToSettle: 14440.47,
};

const mockInconsistentSales = [
    { id: 'C-120', customerName: 'Tienda Moda Rápida', saleDate: '2024-06-15', amount: 85.50, reason: 'Pago pendiente > 60 días' },
    { id: 'C-121', customerName: 'Cafetería Central', saleDate: '2024-06-20', amount: 110.00, reason: 'Pago pendiente > 60 días' },
    { id: 'C-098', customerName: 'Gestoría Digital', saleDate: '2024-05-10', amount: 75.00, reason: 'Clawback mal aplicado. Se aplicó 100% en lugar de 50%.' },
];

type SettlementData = {
    paid: any[];
    clawback: any[];
}

export default function LiquidacionesPage() {
    const { toast } = useToast();
    const [provider, setProvider] = React.useState('');
    const [date, setDate] = React.useState<DateRange | undefined>({ from: new Date(new Date().getFullYear(), new Date().getMonth(), 1), to: new Date() });
    
    const [proformaResult, setProformaResult] = React.useState<typeof mockProformaData | null>(null);
    const [showInconsistentSales, setShowInconsistentSales] = React.useState(false);


    const handleCalculateProforma = () => {
        if (!provider) {
            toast({ variant: 'destructive', title: 'Error', description: 'Por favor, selecciona un proveedor.' });
            return;
        }
        setProformaResult(mockProformaData);
        toast({ title: 'Cálculo Realizado', description: 'Se ha calculado la liquidación con las ventas del proveedor en el período.' });
    };

    const handleGenerateInvoice = () => {
        toast({ title: 'Factura Proforma Generada', description: 'La factura está lista para ser enviada desde el módulo de Facturación.' });
    }

  return (
    <>
    <div className="flex flex-1 flex-col p-4 md:p-8 space-y-6">
      <div className="flex items-center justify-between mb-6">
        <div id="liquidaciones-title">
            <h1 className="text-3xl font-bold">Liquidaciones y Facturación Interna</h1>
            <p className="text-muted-foreground">
                Gestiona la facturación a proveedores y clientes por el uso de la plataforma.
            </p>
        </div>
      </div>
      
       <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card id="proforma-card">
                <CardHeader>
                    <CardTitle>Liquidación a Proveedores (Marketplace)</CardTitle>
                    <CardDescription>Calcula la comisión a facturar a un proveedor por las ventas generadas a través de una campaña del Marketplace.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                     <div>
                        <Label htmlFor="provider-select-proforma">Proveedor</Label>
                        <Select onValueChange={setProvider}>
                            <SelectTrigger id="provider-select-proforma">
                                <SelectValue placeholder="Selecciona un proveedor..." />
                            </SelectTrigger>
                            <SelectContent>
                                {providers.map(p => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
                            </SelectContent>
                        </Select>
                    </div>
                     <div>
                        <Label>Período de Liquidación</Label>
                        <Popover>
                            <PopoverTrigger asChild>
                            <Button id="date" variant={"outline"} className={cn("w-full justify-start text-left font-normal", !date && "text-muted-foreground")}>
                                <CalendarIcon className="mr-2 h-4 w-4" />
                                {date?.from ? (date.to ? (<>{format(date.from, "LLL dd, y", { locale: es })} - {format(date.to, "LLL dd, y", { locale: es })}</>) : format(date.from, "LLL dd, y")) : <span>Selecciona un rango</span>}
                            </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0" align="start">
                            <Calendar initialFocus mode="range" defaultMonth={date?.from} selected={date} onSelect={setDate} numberOfMonths={2} locale={es} />
                            </PopoverContent>
                        </Popover>
                    </div>
                    <Button onClick={handleCalculateProforma} className="w-full">
                        <Calculator className="mr-2 h-4 w-4"/>
                        Calcular Liquidación
                    </Button>

                     {proformaResult && (
                        <div className="pt-4 space-y-3">
                            <div className="flex justify-between items-center bg-gray-100 dark:bg-gray-900/30 p-2 rounded-md">
                                <span className="font-medium flex items-center gap-2">Ventas Totales del Proveedor</span>
                                <span className="font-bold">{proformaResult.totalSales.toFixed(2)} €</span>
                            </div>
                            <div className="flex justify-between items-center bg-red-100 dark:bg-red-900/30 p-2 rounded-md">
                                <span className="font-medium flex items-center gap-2 text-red-700 dark:text-red-400">Comisión Synergy (5%)</span>
                                <span className="font-bold text-red-700 dark:text-red-400">{proformaResult.synergyFee.toFixed(2)} €</span>
                            </div>
                             <div className="flex justify-between items-center bg-blue-100 dark:bg-blue-900/30 p-3 rounded-md">
                                <span className="font-bold text-lg flex items-center gap-2 text-blue-800 dark:text-blue-300">TOTAL A FACTURAR</span>
                                <span className="font-bold text-lg text-blue-800 dark:text-blue-300">{proformaResult.synergyFee.toFixed(2)} €</span>
                            </div>
                            <Button onClick={handleGenerateInvoice} className="w-full">
                                <FileText className="mr-2 h-4 w-4"/> Generar Factura para Proveedor
                            </Button>
                        </div>
                    )}
                </CardContent>
            </Card>

             <Card id="admin-billing-card">
                <CardHeader>
                    <CardTitle>Facturación a Clientes (Uso de Plataforma)</CardTitle>
                    <CardDescription>Gestiona y emite las facturas mensuales a tus clientes por el uso del servicio.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow className="bg-gradient-to-r from-primary to-chart-1 text-white">
                                <TableHead className="text-white rounded-tl-lg">Cliente (Admin)</TableHead>
                                <TableHead className="text-center text-white">Nº Agentes</TableHead>
                                <TableHead className="text-right text-white">Cuota Mensual (€)</TableHead>
                                <TableHead className="text-right text-white rounded-tr-lg">Acciones</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {mockSynergyAdmins.map(admin => (
                                <TableRow key={admin.id}>
                                    <TableCell className="font-medium flex items-center gap-2"><Users className="h-4 w-4 text-muted-foreground"/>{admin.name}</TableCell>
                                    <TableCell className="text-center">{admin.agentCount}</TableCell>
                                    <TableCell className="text-right font-mono">{admin.monthlyFee.toFixed(2)}</TableCell>
                                    <TableCell className="text-right">
                                        <Button size="sm">Emitir Factura</Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
       </div>
    </div>
    </>
  );
}
