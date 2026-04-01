
"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { ScrollArea } from "./ui/scroll-area";
import { CheckCircle, XCircle, FileWarning, AlertTriangle } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { cn } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface SettlementReviewDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  settlementData: { paid: any[]; clawback: any[] } | null;
  fileName: string;
}

// Mock de datos de ventas del sistema para validación
const mockSalesData: { [key: string]: { status: 'Pendiente' | 'Pagada', commission: number, product_id: string } } = {
    'C-123': { status: 'Pendiente', commission: 50, product_id: 'LUZ-01' },
    'C-124': { status: 'Pendiente', commission: 45, product_id: 'LUZ-01' },
    'C-125': { status: 'Pagada', commission: 70, product_id: 'GAS-01' },
    'C-126': { status: 'Pagada', commission: 70, product_id: 'GAS-01' },
};

// Mock de reglas de producto
const productRules: { [key: string]: { clawbackTiers: { untilDays: number, penaltyPercentage: number }[] } } = {
    'LUZ-01': { clawbackTiers: [{ untilDays: 60, penaltyPercentage: 100 }, { untilDays: 90, penaltyPercentage: 50 }] },
    'GAS-01': { clawbackTiers: [{ untilDays: 90, penaltyPercentage: 100 }] },
}

export function SettlementReviewDialog({ open, onOpenChange, settlementData, fileName }: SettlementReviewDialogProps) {
  const { toast } = useToast();

  const handleConfirm = () => {
    // Here you would call an API to process the settlement data
    console.log("Confirming settlement:", settlementData);
    toast({
      title: "Liquidación Procesada",
      description: `Se han actualizado los estados de ${settlementData?.paid.length || 0} ventas a 'Pagada' y ${settlementData?.clawback.length || 0} a 'Clawback'.`,
    });
    onOpenChange(false);
  };
  
  const getKeys = (data: any[]): string[] => {
      if (!data || data.length === 0) return [];
      return Object.keys(data[0]);
  }

  const validateClawback = (clawbackRow: any) => {
    const saleId = clawbackRow['ID Contrato'];
    const systemSale = mockSalesData[saleId];
    if (!systemSale) {
        return { valid: false, reason: "Venta no encontrada en el sistema." };
    }
    if (systemSale.status !== 'Pagada') {
        return { valid: false, reason: "Intento de clawback sobre una venta no pagada." };
    }

    // Validación de discrepancia de penalización
    const productRule = productRules[systemSale.product_id];
    if (productRule && clawbackRow['Dias Antiguedad'] && clawbackRow['Penalizacion Aplicada (%)']) {
        const antiquity = parseInt(clawbackRow['Dias Antiguedad'], 10);
        const appliedPenalty = parseInt(clawbackRow['Penalizacion Aplicada (%)'], 10);
        const applicableTier = productRule.clawbackTiers.sort((a,b) => a.untilDays - b.untilDays).find(tier => antiquity <= tier.untilDays);
        const expectedPenalty = applicableTier ? applicableTier.penaltyPercentage : 0;
        if (appliedPenalty !== expectedPenalty) {
             return { valid: true, warning: `Penalización incorrecta. Se esperaba ${expectedPenalty}% y se aplicó ${appliedPenalty}%.` };
        }
    }
    return { valid: true };
  }
  
  const paidKeys = getKeys(settlementData?.paid || []);
  const clawbackKeys = getKeys(settlementData?.clawback || []);


  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl">
        <DialogHeader>
          <DialogTitle>Revisar y Auditar Liquidación</DialogTitle>
          <DialogDescription>
            Revisa los datos extraídos del fichero "{fileName}". El sistema ha realizado una auditoría automática. Al confirmar, se actualizarán los estados de estas ventas.
          </DialogDescription>
        </DialogHeader>
        
        {!settlementData || (settlementData.paid.length === 0 && settlementData.clawback.length === 0) ? (
            <div className="flex flex-col items-center justify-center p-10 border-2 border-dashed rounded-lg text-center my-4">
                <FileWarning className="h-12 w-12 text-muted-foreground mb-4"/>
                <h3 className="text-lg font-semibold">No se encontraron datos</h3>
                <p className="text-sm text-muted-foreground">
                    Asegúrate de que el fichero Excel contiene las pestañas "Pagadas" y/o "Bajas" con datos.
                </p>
            </div>
        ) : (
             <Tabs defaultValue="paid" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="paid" disabled={settlementData.paid.length === 0}>
                        <CheckCircle className="mr-2 h-4 w-4 text-green-500"/>
                        Ventas a Pagar ({settlementData.paid.length})
                    </TabsTrigger>
                    <TabsTrigger value="clawback" disabled={settlementData.clawback.length === 0}>
                         <XCircle className="mr-2 h-4 w-4 text-red-500"/>
                        Bajas (Clawbacks) ({settlementData.clawback.length})
                    </TabsTrigger>
                </TabsList>
                <TabsContent value="paid">
                    <ScrollArea className="h-72 mt-4">
                        <Table stickyHeader>
                            <TableHeader>
                                <TableRow>
                                    {paidKeys.map(key => <TableHead key={key}>{key}</TableHead>)}
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {settlementData.paid.map((row, index) => (
                                    <TableRow key={index}>
                                        {paidKeys.map(key => <TableCell key={key}>{row[key]}</TableCell>)}
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </ScrollArea>
                </TabsContent>
                <TabsContent value="clawback">
                     <ScrollArea className="h-72 mt-4">
                        <Table stickyHeader>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Auditoría</TableHead>
                                    {clawbackKeys.map(key => <TableHead key={key}>{key}</TableHead>)}
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {settlementData.clawback.map((row, index) => {
                                    const validation = validateClawback(row);
                                    return (
                                        <TableRow key={index} className={cn(!validation.valid && "bg-red-100 dark:bg-red-900/30", validation.warning && "bg-yellow-100 dark:bg-yellow-900/30")}>
                                            <TableCell>
                                                <TooltipProvider>
                                                    <Tooltip>
                                                        <TooltipTrigger>
                                                            {!validation.valid ? (
                                                                <XCircle className="h-5 w-5 text-red-600"/>
                                                            ) : validation.warning ? (
                                                                <AlertTriangle className="h-5 w-5 text-yellow-600"/>
                                                            ) : (
                                                                <CheckCircle className="h-5 w-5 text-green-600"/>
                                                            )}
                                                        </TooltipTrigger>
                                                        <TooltipContent>
                                                            <p>{validation.reason || validation.warning || "Clawback Válido"}</p>
                                                        </TooltipContent>
                                                    </Tooltip>
                                                </TooltipProvider>
                                            </TableCell>
                                            {clawbackKeys.map(key => <TableCell key={key}>{row[key]}</TableCell>)}
                                        </TableRow>
                                    );
                                })}
                            </TableBody>
                        </Table>
                    </ScrollArea>
                </TabsContent>
            </Tabs>
        )}

        <DialogFooter className="pt-4">
          <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button type="button" onClick={handleConfirm} disabled={!settlementData || (settlementData.paid.length === 0 && settlementData.clawback.length === 0)}>
            Confirmar y Actualizar Estados
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
