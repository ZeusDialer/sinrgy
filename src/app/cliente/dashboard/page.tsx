
"use client";

import * as React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, PauseCircle, Phone, Zap, MessageSquare, PhoneForwarded, Info, FileSignature } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { MessageCreationDialog } from "@/components/message-creation-dialog";
import { useAuth } from "@/context/auth-context";
import { useToast } from "@/hooks/use-toast";
import { createFollowUpTask } from "@/ai/flows/tasks-flow";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { SignatureCreationDialog } from "@/components/signature-creation-dialog";

const mockServices = [
    {
        id: "SRV-001",
        serviceName: "Suministro Eléctrico Principal",
        type: "Energía",
        status: "Activo",
        nextBillDate: "2024-09-01",
        details: "Tarifa Plana 24h",
        commercial: "juan.perez@synergy.com",
        description: "Disfruta de un precio fijo en tu factura de la luz durante todo el año, sin sorpresas. Incluye un 15% de descuento en el término de potencia durante los 6 primeros meses.",
    },
    {
        id: "SRV-002",
        serviceName: "Línea Móvil Principal",
        type: "Telefonía",
        status: "Activo",
        nextBillDate: "2024-08-25",
        details: "Fibra 600MB + 50GB Móvil",
        commercial: "juan.perez@synergy.com",
        description: "La mejor fibra óptica y línea móvil con 50GB de datos a un precio imbatible. Incluye llamadas ilimitadas y roaming en la UE.",
    },
    {
        id: "SRV-003",
        serviceName: "Suministro de Gas",
        type: "Energía",
        status: "Suspendido",
        nextBillDate: "N/A",
        details: "Tarifa RL.2",
        commercial: "juan.perez@synergy.com",
        description: "Tarifa de gas para consumos domésticos medios, ideal para calefacción y agua caliente sanitaria."
    }
];

const mockPendingDocs = [
    { id: 'doc-001', name: 'Contrato de Cesión de Número (+34911234569)', type: 'Contrato', status: 'Pendiente de Firma'}
];


const getTypeIcon = (type: string) => {
    switch (type) {
        case 'Energía': return <Zap className="h-4 w-4 text-yellow-500" />;
        case 'Telefonía': return <Phone className="h-4 w-4 text-blue-500" />;
        default: return <Zap className="h-4 w-4" />;
    }
}

export default function ClienteDashboardPage() {
    const { user } = useAuth();
    const { toast } = useToast();
    const [isMessageDialogOpen, setIsMessageDialogOpen] = React.useState(false);
    const [isDetailsOpen, setIsDetailsOpen] = React.useState(false);
    const [isSignatureOpen, setIsSignatureOpen] = React.useState(false);
    const [selectedService, setSelectedService] = React.useState<(typeof mockServices)[0] | null>(null);

    const handleRequestCall = async () => {
        if (!user) return;
        
        toast({
            title: "Generando solicitud...",
            description: "Creando una tarea para que tu comercial te llame."
        });

        try {
            await createFollowUpTask({
                leadId: `CLIENTE-${user.username}`,
                customerName: user.name,
                dueDate: new Date().toISOString(),
                assignedTo: 'Comercial Asignado',
                description: `El cliente ${user.name} solicita una llamada.`
            });
             toast({
                title: "Solicitud Enviada",
                description: "Tu comercial ha sido notificado y te llamará lo antes posible."
            });
        } catch (error) {
            toast({
                variant: 'destructive',
                title: "Error",
                description: "No se pudo procesar tu solicitud. Por favor, inténtalo más tarde."
            });
        }
    }

    const showDetails = (service: (typeof mockServices)[0]) => {
        setSelectedService(service);
        setIsDetailsOpen(true);
    }

    const handleSignatureSave = (signatureData: string) => {
        console.log("Signature saved:", signatureData);
        // Aquí se llamaría a una API para guardar la firma y actualizar el estado del documento
        toast({
            title: "Documento Firmado",
            description: "El contrato ha sido firmado y notificado a nuestros sistemas.",
        });
    }
    
  return (
    <>
    <div className="flex flex-1 flex-col space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Mis Servicios Contratados</h1>
        <p className="text-muted-foreground">
            Aquí puede ver un resumen de todos los servicios que tiene activos con nosotros.
        </p>
      </div>

       <Card>
          <CardHeader>
              <CardTitle>Contacto y Soporte</CardTitle>
              <CardDescription>¿Necesitas ayuda? Contacta con tu comercial.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col sm:flex-row gap-4">
              <Button className="w-full sm:w-auto" onClick={() => setIsMessageDialogOpen(true)}>
                  <MessageSquare className="mr-2 h-4 w-4" /> Enviar Mensaje / WhatsApp
              </Button>
              <Button className="w-full sm:w-auto" variant="outline" onClick={handleRequestCall}>
                  <PhoneForwarded className="mr-2 h-4 w-4" /> Quiero que me llamen
              </Button>
          </CardContent>
      </Card>
      
        {mockPendingDocs.length > 0 && (
            <Card className="border-primary">
                <CardHeader>
                    <CardTitle>Acciones Pendientes</CardTitle>
                    <CardDescription>Tienes documentos importantes que requieren tu atención.</CardDescription>
                </CardHeader>
                <CardContent>
                    {mockPendingDocs.map((doc) => (
                         <div key={doc.id} className="flex justify-between items-center p-3 bg-primary/10 rounded-lg">
                            <div>
                                <p className="font-semibold text-primary">{doc.name}</p>
                                <p className="text-sm text-primary/80">{doc.status}</p>
                            </div>
                             <Button onClick={() => setIsSignatureOpen(true)}>
                                <FileSignature className="mr-2 h-4 w-4"/> Revisar y Firmar
                            </Button>
                         </div>
                    ))}
                </CardContent>
            </Card>
        )}

      <Card>
          <CardHeader>
              <CardTitle>Listado de Servicios</CardTitle>
          </CardHeader>
          <CardContent>
              <Table>
                  <TableHeader>
                      <TableRow>
                          <TableHead>Servicio</TableHead>
                          <TableHead>Tipo</TableHead>
                          <TableHead>Próxima Factura</TableHead>
                          <TableHead>Estado</TableHead>
                          <TableHead className="text-center">Acciones</TableHead>
                      </TableRow>
                  </TableHeader>
                  <TableBody>
                      {mockServices.map((service) => (
                          <TableRow key={service.id}>
                              <TableCell>
                                  <div className="font-medium">{service.serviceName}</div>
                                  <div className="text-sm text-muted-foreground">{service.details}</div>
                              </TableCell>
                              <TableCell>
                                  <div className="flex items-center gap-2">{getTypeIcon(service.type)} {service.type}</div>
                              </TableCell>
                              <TableCell>{service.nextBillDate}</TableCell>
                              <TableCell>
                                  <Badge variant={service.status === 'Activo' ? 'default' : 'secondary'} className={cn(service.status === 'Activo' && "bg-green-600 hover:bg-green-700")}>
                                      {service.status === 'Activo' ? <CheckCircle className="mr-1 h-4 w-4"/> : <PauseCircle className="mr-1 h-4 w-4"/>}
                                      {service.status}
                                  </Badge>
                              </TableCell>
                              <TableCell className="text-center">
                                  <Button variant="outline" size="sm" onClick={() => showDetails(service)}>
                                      <Info className="mr-2 h-4 w-4" />
                                      Más Información
                                  </Button>
                              </TableCell>
                          </TableRow>
                      ))}
                  </TableBody>
              </Table>
          </CardContent>
      </Card>
    </div>

    <MessageCreationDialog
        open={isMessageDialogOpen}
        onOpenChange={setIsMessageDialogOpen}
        initialTo={['juan.perez@synergy.com']}
        initialSubject={`Consulta de ${user?.name}`}
    />

    <AlertDialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <AlertDialogContent>
            <AlertDialogHeader>
                <AlertDialogTitle>Detalles de: {selectedService?.serviceName}</AlertDialogTitle>
                <AlertDialogDescription className="pt-4 text-left">
                   {selectedService?.description || "No hay una descripción disponible para este servicio."}
                </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
                <AlertDialogAction onClick={() => setIsDetailsOpen(false)}>Entendido</AlertDialogAction>
            </AlertDialogFooter>
        </AlertDialogContent>
    </AlertDialog>
    
    <SignatureCreationDialog
        open={isSignatureOpen}
        onOpenChange={setIsSignatureOpen}
        onSignatureSave={handleSignatureSave}
    />
    </>
  );
}
