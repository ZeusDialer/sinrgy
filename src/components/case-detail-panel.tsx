
"use client";

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { FileText, Phone, Mail, Paperclip, MessageSquare, Clock, Send } from "lucide-react";
import type { CasoVicidial } from "@/hooks/useBackofficeVicidial";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";

interface CaseDetailPanelProps {
    caseData: CasoVicidial | null;
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

const getActivityIcon = (type: string) => {
    switch (type) {
        case 'call': return <Phone className="h-4 w-4"/>;
        case 'email': return <Mail className="h-4 w-4"/>;
        case 'note':
        default: return <MessageSquare className="h-4 w-4"/>;
    }
}

const initialActivities = [
    { id: 1, type: 'note', content: 'Cliente contacta por error en factura de Agosto. Alega un sobrecoste en el término de potencia.', user: 'Sistema', createdAt: new Date('2024-09-05T10:00:00Z') },
    { id: 2, type: 'call', content: 'Llamada saliente al cliente. Se le solicita envío de la factura para verificación. Cliente confirma que la enviará por email.', user: 'María Fernández', createdAt: new Date('2024-09-05T11:30:00Z') },
    { id: 3, type: 'email', content: 'Email recibido del cliente con la factura adjunta "factura_agosto.pdf".', user: 'Sistema', createdAt: new Date('2024-09-05T14:00:00Z') },
    { id: 4, type: 'note', content: 'Se ha verificado la factura. Efectivamente, se aplicó una tarifa incorrecta. Se procede a solicitar abono a facturación.', user: 'María Fernández', createdAt: new Date('2024-09-06T09:15:00Z') },
];


export function CaseDetailPanel({ caseData, open, onOpenChange }: CaseDetailPanelProps) {
    const { toast } = useToast();
    const [note, setNote] = useState("");
    const [activities, setActivities] = useState(initialActivities);

    if (!caseData) return null;

    const handleAction = async (action: string) => {
        toast({
            title: "Procesando...",
            description: `Iniciando acción: ${action}.`
        });

        try {
            // SIMULACIÓN DE LLAMADA API
            await new Promise(resolve => setTimeout(resolve, 1000));
            // Ejemplo de cómo se vería una llamada real:
            // if (action === "Iniciar Llamada") {
            //   await fetch(`/api/vicidial/call`, { method: 'POST', body: JSON.stringify({ caseId: caseData.id }) });
            // } else if (action === "Enviar Email") {
            //   await fetch(`/api/email/send`, { method: 'POST', body: JSON.stringify({ caseId: caseData.id, to: caseData.customerEmail }) });
            // }

            toast({
                title: `Acción Completada: ${action}`,
                description: `Se ha procesado la acción para el cliente ${caseData.customer}.`
            });
        } catch (error) {
             toast({
                variant: "destructive",
                title: "Error de Red",
                description: "No se pudo completar la acción. Revisa la conexión con la API.",
            });
        }
    }

    const handleAddNote = async () => {
        if(note.trim() === "") return;
        
        const newActivity = {
            id: Date.now(), // Usar timestamp para ID único en simulación
            type: "note",
            content: note,
            user: "Backoffice",
            createdAt: new Date(),
        };
        
        try {
             // SIMULACIÓN DE LLAMADA API PARA GUARDAR NOTA
            await new Promise(resolve => setTimeout(resolve, 500));
            // fetch(`/api/cases/${caseData.id}/notes`, { method: 'POST', body: JSON.stringify(newActivity) });

            setActivities([newActivity, ...activities]);
            toast({
                title: "Nota añadida",
                description: "La nota ha sido añadida al historial del caso."
            });
            setNote("");
        } catch (error) {
            toast({
                variant: "destructive",
                title: "Error al guardar",
                description: "No se pudo guardar la nota en el sistema."
            });
        }
    }

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent className="sm:max-w-2xl w-full p-0">
                <div className="flex flex-col h-full">
                    <SheetHeader className="p-6 border-b">
                        <SheetTitle className="text-2xl font-bold">
                            Caso #{caseData.id} – {caseData.title}
                        </SheetTitle>
                        <SheetDescription>
                            Cliente: <span className="font-medium">{caseData.customer}</span> · Comercial:{" "}
                            <span className="font-medium">{caseData.commercialId}</span>
                        </SheetDescription>
                        <div className="flex gap-2 pt-2">
                            <Badge variant="outline">Estado: {caseData.status}</Badge>
                            <Badge variant={caseData.priority === 'Alta' ? 'destructive' : 'secondary'}>Prioridad: {caseData.priority}</Badge>
                        </div>
                    </SheetHeader>
                    
                    <div className="flex-1 overflow-y-auto">
                        <Tabs defaultValue="actividades" className="w-full p-6">
                            <TabsList className="grid grid-cols-3 md:grid-cols-4 w-full">
                                <TabsTrigger value="resumen"><FileText className="w-4 h-4 mr-1" /> Resumen</TabsTrigger>
                                <TabsTrigger value="actividades"><Clock className="w-4 h-4 mr-1" /> Historial</TabsTrigger>
                                <TabsTrigger value="comunicaciones"><Send className="w-4 h-4 mr-1" /> Comunicaciones</TabsTrigger>
                                <TabsTrigger value="documentos"><Paperclip className="w-4 h-4 mr-1" /> Documentos</TabsTrigger>
                            </TabsList>
                            
                             <TabsContent value="resumen" className="mt-6">
                                <div className="space-y-4">
                                  <p><strong>Asignado a:</strong> {caseData.assignedTo}</p>
                                  <p><strong>Fecha de creación:</strong> {new Date(caseData.createdAt).toLocaleDateString()}</p>
                                  <p><strong>Campaña:</strong> {caseData.campaign}</p>
                                  <Separator />
                                  <Button variant="outline">Cambiar Estado</Button>
                                  <Button variant="secondary">Reasignar Caso</Button>
                                </div>
                            </TabsContent>

                            <TabsContent value="actividades" className="mt-6">
                                 <div className="space-y-2 mb-6">
                                     <Label htmlFor="new-note">Añadir Nota o Registrar Actividad</Label>
                                     <Textarea id="new-note" placeholder="Escribe aquí para registrar una nueva gestión..." value={note} onChange={(e) => setNote(e.target.value)} />
                                     <div className="flex justify-end gap-2">
                                        <Button variant="outline" size="sm" onClick={() => handleAction("Registrar Llamada")}>Registrar Llamada</Button>
                                        <Button size="sm" onClick={handleAddNote}>Añadir Nota</Button>
                                     </div>
                                 </div>
                                 <Separator />
                                 <div className="relative pl-6 pt-6">
                                    {activities.map((activity, index) => (
                                        <div key={activity.id} className="mb-8">
                                            <div className="absolute left-[-9px] top-1 flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground">
                                                {getActivityIcon(activity.type)}
                                            </div>
                                            <div className="ml-8 space-y-1">
                                                <div className="flex items-center justify-between">
                                                    <p className="font-semibold text-sm">{activity.user}</p>
                                                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                                                        <Clock className="h-3 w-3"/>
                                                        {new Date(activity.createdAt).toLocaleString('es-ES')}
                                                    </p>
                                                </div>
                                                <p className="text-sm p-3 rounded-md bg-muted">{activity.content}</p>
                                            </div>
                                            {index < activities.length - 1 && (
                                                <div className="absolute left-[-1px] top-8 h-[calc(100%-1rem)] w-0.5 bg-border"></div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </TabsContent>

                            <TabsContent value="comunicaciones" className="mt-6">
                                <div className="space-y-4">
                                    <h4 className="font-semibold">Acciones Rápidas</h4>
                                    <Button className="w-full justify-start gap-2" variant="outline" onClick={() => handleAction("Enviar Email")}>
                                        <Mail className="h-4 w-4"/> Enviar Email al Cliente
                                    </Button>
                                    <Button className="w-full justify-start gap-2" variant="outline" onClick={() => handleAction("Iniciar Llamada")}>
                                        <Phone className="h-4 w-4"/> Iniciar Llamada (Vicidial)
                                    </Button>
                                     <Button className="w-full justify-start gap-2" variant="outline" onClick={() => handleAction("Enviar Mensaje Interno")}>
                                        <MessageSquare className="h-4 w-4"/> Enviar Mensaje Interno
                                    </Button>
                                </div>
                            </TabsContent>

                            <TabsContent value="documentos" className="mt-6">
                                <Button variant="outline">Subir Documento</Button>
                                <ul className="mt-4 text-sm list-disc pl-6">
                                    <li>contrato_cliente.pdf</li>
                                    <li>factura_reclamada.pdf</li>
                                </ul>
                            </TabsContent>
                        </Tabs>
                    </div>
                </div>
            </SheetContent>
        </Sheet>
    );
}
