
"use client";

import * as React from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { ScrollArea } from "./ui/scroll-area";
import InvoiceTemplate from "./invoice-template";
import { Button } from "./ui/button";
import { useToast } from "@/hooks/use-toast";
import { FileText, Send } from "lucide-react";


interface InvoicePreviewDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  clientData: any | null;
  companyData: any;
  invoiceNumber: string;
  invoiceDate: Date;
}

export function InvoicePreviewDialog({ open, onOpenChange, clientData, companyData, invoiceNumber, invoiceDate }: InvoicePreviewDialogProps) {
    const { toast } = useToast();
    
    if (!clientData) return null;

    const subtotal = clientData.totalAmount;
    const ivaRate = 0.21;
    const iva = subtotal * ivaRate;
    const total = subtotal + iva;

    const handleConfirm = () => {
        toast({
            title: "Factura Enviada",
            description: `La factura ${invoiceNumber} se ha enviado al cliente ${clientData.tenantName}.`
        });
        onOpenChange(false);
    }
    
    const documentData = {
        factura: invoiceNumber,
        fecha: invoiceDate.toLocaleDateString('es-ES'),
        items: clientData.lineItems,
        total: total,
    };
    
    const clientInfo = {
        nombre: clientData.tenantName,
        direccion: "Dirección de ejemplo, 123",
        ciudad: "Ciudad, 08080",
        dni: "A12345678"
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-4xl">
                <DialogHeader>
                    <DialogTitle>Previsualización de Factura: {invoiceNumber}</DialogTitle>
                    <DialogDescription>
                        Revisa la factura para el cliente <strong>{clientData.tenantName}</strong> antes de enviarla.
                    </DialogDescription>
                </DialogHeader>
                <ScrollArea className="max-h-[65vh]">
                    <div className="p-4 bg-gray-100 dark:bg-gray-800 rounded-md my-4">
                        <InvoiceTemplate
                            document={documentData}
                            company={companyData}
                            accentColor="#007bff"
                            backgroundColor="#ffffff"
                            cliente={clientInfo}
                            subtotal={subtotal.toFixed(2)}
                            iva={iva.toFixed(2)}
                            total={total}
                            cuentaBancaria={companyData.accountNumber || "ES00 0000 0000 0000 0000 0000"}
                        />
                    </div>
                </ScrollArea>
                <DialogFooter>
                    <Button variant="ghost" onClick={() => onOpenChange(false)}>Cancelar</Button>
                    <Button onClick={handleConfirm}>
                        <Send className="mr-2 h-4 w-4"/>
                        Confirmar y Enviar Factura
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

