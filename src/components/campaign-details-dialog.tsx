
"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "./ui/scroll-area";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { Badge } from "./ui/badge";

export type AgreementDetails = {
    baseCommission: string;
    clawbackPolicy: { untilDays?: number; untilMonths?: number; penaltyPercentage: number }[];
    renewalBonus: string;
    operationalCosts?: string;
}

interface CampaignDetailsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  campaignName?: string;
  agreement?: AgreementDetails | null;
}

export function CampaignDetailsDialog({ open, onOpenChange, campaignName, agreement }: CampaignDetailsDialogProps) {
    if (!agreement) return null;

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-2xl">
                <DialogHeader>
                    <DialogTitle>Detalles del Acuerdo: {campaignName}</DialogTitle>
                    <DialogDescription>
                        A continuación se detallan todas las condiciones comerciales y operativas para esta campaña.
                    </DialogDescription>
                </DialogHeader>
                <ScrollArea className="max-h-[60vh] p-1">
                    <div className="space-y-6 pr-4">
                        <section>
                            <h3 className="font-semibold text-lg mb-2">Condiciones de Comisión</h3>
                            <div className="p-4 border rounded-md bg-muted/50">
                                <p><strong>Comisión Base:</strong> {agreement.baseCommission}</p>
                            </div>
                        </section>

                        <section>
                            <h3 className="font-semibold text-lg mb-2">Política de Clawback (Bajas)</h3>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Antigüedad de la Venta</TableHead>
                                        <TableHead className="text-right">Penalización</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {agreement.clawbackPolicy.length > 0 ? (
                                        agreement.clawbackPolicy.map((tier, index) => (
                                            <TableRow key={index}>
                                                <TableCell>Hasta {tier.untilDays || (tier.untilMonths || 0) * 30} días</TableCell>
                                                <TableCell className="text-right">
                                                    <Badge variant="destructive">{tier.penaltyPercentage}% de la comisión</Badge>
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    ) : (
                                        <TableRow><TableCell colSpan={2} className="text-center">No hay política de clawback definida.</TableCell></TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </section>
                        
                        <section>
                            <h3 className="font-semibold text-lg mb-2">Condiciones de Renovación</h3>
                             <div className="p-4 border rounded-md bg-muted/50">
                                <p><strong>Bonus por Renovación:</strong> {agreement.renewalBonus}</p>
                            </div>
                        </section>

                        {agreement.operationalCosts && (
                            <section>
                                <h3 className="font-semibold text-lg mb-2">Costes Operativos</h3>
                                <div className="p-4 border rounded-md bg-muted/50">
                                    <p>{agreement.operationalCosts}</p>
                                </div>
                            </section>
                        )}
                    </div>
                </ScrollArea>
            </DialogContent>
        </Dialog>
    );
}
