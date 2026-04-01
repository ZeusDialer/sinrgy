
"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { PlusCircle, MessageSquare, MoreHorizontal, FileSignature, CheckCircle } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator
} from "@/components/ui/dropdown-menu";
import { MessageCreationDialog } from "@/components/message-creation-dialog";
import { SignatureCreationDialog } from "@/components/signature-creation-dialog";
import { useToast } from "@/hooks/use-toast";
import { PhoneContract } from "@/components/templates/groups/group13/PhoneContract";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";

const mockTickets = [
    { id: 'TICKET-201', subject: 'Consulta sobre comisión de venta', status: 'Resuelto', date: '2024-08-19' },
    { id: 'TICKET-202', subject: 'No puedo acceder al simulador', status: 'En Progreso', date: '2024-08-21' },
];

const mockPendingDocs = [
    { id: 'doc-001', name: 'Contrato de Cesión de Número (+34911234569)', type: 'Contrato', status: 'Pendiente de Firma'}
];

const quickActions = [
    { label: "Necesito una nueva licencia de agente", subject: "Solicitud de Licencia de Agente Adicional" },
    { label: "Necesito un nuevo número de teléfono", subject: "Solicitud de Nuevo Número de Teléfono" },
    { label: "Problema con la API de Zeus", subject: "Incidencia con la API de Zeus" },
    { label: "Duda sobre cálculo de comisiones", subject: "Consulta sobre Comisiones" },
];

export default function SoportePage() {
    const router = useRouter();
    const { toast } = useToast();
    const [isMessageDialogOpen, setIsMessageDialogOpen] = React.useState(false);
    const [messageProps, setMessageProps] = React.useState({});
    const [isContractViewOpen, setIsContractViewOpen] = React.useState(false);
    const [isSignatureOpen, setIsSignatureOpen] = React.useState(false);

    const handleNewTicket = () => {
        setMessageProps({ initialSubject: '' });
        setIsMessageDialogOpen(true);
    };

    const handleQuickAction = (action: { label: string; subject: string }) => {
        setMessageProps({ initialSubject: action.subject });
        setIsMessageDialogOpen(true);
    };
    
    const handleViewContract = () => {
        setIsContractViewOpen(true);
    }
    
    const handleSignContract = () => {
        setIsContractViewOpen(false);
        setIsSignatureOpen(true);
    };

    const handleSignatureSave = (signatureData: string) => {
        console.log("Signature saved, updating document status...", signatureData);
        toast({
            title: "Documento Firmado Correctamente",
            description: "El contrato ha sido firmado y notificado a administración.",
        });
        // Here you would update the document status in the backend
    }

    const getStatusBadgeVariant = (status: string) => {
        switch (status) {
            case 'Resuelto': return 'default';
            case 'En Progreso': return 'secondary';
            default: return 'outline';
        }
    };

    return (
        <>
        <div className="flex-1 space-y-6 p-4 md:p-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold">Centro de Soporte</h1>
                    <p className="text-muted-foreground">Gestiona tus incidencias, realiza solicitudes y firma documentos.</p>
                </div>
                 <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button>
                            <PlusCircle className="mr-2 h-4 w-4" />
                            Nueva Solicitud
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={handleNewTicket}>Crear Ticket Personalizado</DropdownMenuItem>
                        <DropdownMenuSeparator />
                        {quickActions.map(action => (
                            <DropdownMenuItem key={action.label} onClick={() => handleQuickAction(action)}>
                                {action.label}
                            </DropdownMenuItem>
                        ))}
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
            
             <Card>
                <CardHeader>
                    <CardTitle>Documentos Pendientes de Firma</CardTitle>
                </CardHeader>
                 <CardContent>
                    {mockPendingDocs.length > 0 ? mockPendingDocs.map(doc => (
                        <div key={doc.id} className="flex justify-between items-center p-3 bg-primary/10 rounded-lg">
                            <div>
                                <p className="font-semibold text-primary">{doc.name}</p>
                                <p className="text-sm text-primary/80">{doc.status}</p>
                            </div>
                            <Button onClick={handleViewContract}>
                                <FileSignature className="mr-2 h-4 w-4"/> Revisar y Firmar
                            </Button>
                        </div>
                    )) : (
                        <p className="text-sm text-muted-foreground text-center py-4">No tienes documentos pendientes de firma.</p>
                    )}
                 </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Historial de Tickets de Soporte</CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Ticket ID</TableHead>
                                <TableHead>Asunto</TableHead>
                                <TableHead>Fecha</TableHead>
                                <TableHead>Estado</TableHead>
                                <TableHead className="text-right">Acciones</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {mockTickets.map(ticket => (
                                <TableRow key={ticket.id}>
                                    <TableCell className="font-medium">{ticket.id}</TableCell>
                                    <TableCell>{ticket.subject}</TableCell>
                                    <TableCell>{ticket.date}</TableCell>
                                    <TableCell>
                                        <Badge variant={getStatusBadgeVariant(ticket.status) as any}>{ticket.status}</Badge>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Button variant="outline" size="sm">Ver Detalles</Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
        <MessageCreationDialog open={isMessageDialogOpen} onOpenChange={setIsMessageDialogOpen} {...messageProps} />
        
        <Dialog open={isContractViewOpen} onOpenChange={setIsContractViewOpen}>
            <DialogContent className="max-w-4xl">
                 <DialogHeader>
                    <DialogTitle>Revisión del Contrato de Cesión</DialogTitle>
                </DialogHeader>
                <div className="p-4 bg-gray-100 dark:bg-gray-800 rounded-md my-4 max-h-[70vh] overflow-y-auto">
                     <PhoneContract 
                        clientName="Cliente Ejemplo"
                        clientDni="A12345678"
                        clientEmail="cliente@ejemplo.com"
                        cedenteName="ZeusDialer.com (Jetgalactic)"
                        cedenteCif="B707679394"
                        numeroCedido="+34 911 23 45 69"
                        fechaInicio={new Date().toLocaleDateString('es-ES')}
                        fechaFin="Indefinida"
                        localidad="A Coruña"
                        fechaFirma={new Date().toLocaleDateString('es-ES')}
                    />
                </div>
                <DialogFooter>
                    <Button variant="ghost" onClick={() => setIsContractViewOpen(false)}>Cancelar</Button>
                    <Button onClick={handleSignContract}>
                        <CheckCircle className="mr-2 h-4 w-4"/> Proceder a Firmar
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
        
        <SignatureCreationDialog 
            open={isSignatureOpen} 
            onOpenChange={setIsSignatureOpen} 
            onSignatureSave={handleSignatureSave} 
        />
        </>
    );
}
