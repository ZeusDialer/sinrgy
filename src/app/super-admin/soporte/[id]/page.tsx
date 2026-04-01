

"use client";

import * as React from "react";
import { useParams, useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Clock, MessageSquare, Paperclip, Send, User, Bot, RefreshCcw, HardDrive, AlertTriangle, Code, Shield, Mic, Square, Phone, Mail, FileDown, Server, Clone, Power } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { runSupportAssistant } from "@/ai/flows/support-assistant-flow";
import { manageLinodeServer } from "@/ai/flows/linode-server-flow";
import { useAuth } from "@/context/auth-context";


const mockTickets = [
    { id: 'TICKET-001', client: 'Call Center Soluciones S.L.', clientPhone: '34600111222', clientEmail: 'soporte@callcentersoluciones.es', subject: 'Error al cargar ventas', status: 'Abierto', date: '2024-08-20', priority: 'Alta', history: [
        { user: 'Cliente', date: '2024-08-20 10:00', content: 'No podemos subir el fichero de ventas de hoy, da un error de formato.'},
        { user: 'Soporte Synergy', date: '2024-08-20 10:15', content: 'Recibido. Estamos revisando el log de errores. ¿Podrían reenviarnos el fichero a soporte@synergy.com para analizarlo?'}
    ]},
    { id: 'TICKET-002', client: 'Ventas Telefónicas Express', clientPhone: '34600222333', clientEmail: 'admin@ventasexpress.com', subject: 'Consulta sobre facturación', status: 'Resuelto', date: '2024-08-18', priority: 'Baja', history: [] },
    { id: 'TICKET-003', client: 'Telemarketing Global', clientPhone: '34600444555', clientEmail: 'it@telemarketingglobal.com', subject: 'API de Vicidial no responde', status: 'En Progreso', date: '2024-08-21', priority: 'Alta', history: [] },
];


export default function SuperAdminTicketDetailPage() {
    const params = useParams();
    const router = useRouter();
    const { toast } = useToast();
    const ticketId = params.id as string;
    const { hasPermission } = useAuth();


    const [ticket, setTicket] = React.useState<(typeof mockTickets)[0] | null>(null);
    const [newResponse, setNewResponse] = React.useState("");
    const [isBackingUp, setIsBackingUp] = React.useState(false);
    
    // --- State for AI Assistant ---
    const [aiChatHistory, setAiChatHistory] = React.useState<{ user: 'agent' | 'ai', text: string }[]>([]);
    const [agentQuery, setAgentQuery] = React.useState("");
    const [isAiLoading, setIsAiLoading] = React.useState(false);
    const [isListening, setIsListening] = React.useState(false);
    const recognitionRef = React.useRef<any>(null);


    React.useEffect(() => {
        const ticketData = mockTickets.find(t => t.id === ticketId);
        setTicket(ticketData || null);
        if (ticketData) {
            setAiChatHistory([{ user: 'ai', text: `Hola, he analizado el ticket sobre "${ticketData.subject}". ¿Cómo puedo ayudarte a resolverlo?` }]);
        }
    }, [ticketId]);
    
    // --- Voice Recognition Logic ---
    React.useEffect(() => {
        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        if (SpeechRecognition) {
            recognitionRef.current = new SpeechRecognition();
            recognitionRef.current.continuous = true;
            recognitionRef.current.lang = 'es-ES';
            recognitionRef.current.onresult = (event: any) => {
                const last = event.results.length - 1;
                const transcript = event.results[last][0].transcript;
                setAgentQuery(prev => prev + transcript + ' ');
            };
            recognitionRef.current.onend = () => {
                setIsListening(false);
            }
        }
    }, []);

    const toggleListen = () => {
        if (isListening) {
            recognitionRef.current?.stop();
        } else {
            recognitionRef.current?.start();
        }
        setIsListening(!isListening);
    };

    const handleSendToAI = async () => {
        if (agentQuery.trim() === '' || !ticket) return;
        
        const currentQuery = agentQuery;
        setAiChatHistory(prev => [...prev, { user: 'agent', text: currentQuery }]);
        setAgentQuery("");
        setIsAiLoading(true);

        try {
            const result = await runSupportAssistant({
                query: currentQuery,
                ticketSubject: ticket.subject,
                ticketHistory: ticket.history.map(h => `${h.user}: ${h.content}`).join('\n')
            });
            setAiChatHistory(prev => [...prev, { user: 'ai', text: result }]);
        } catch (error) {
             const errorMessage = error instanceof Error ? error.message : "Error desconocido";
             setAiChatHistory(prev => [...prev, { user: 'ai', text: `Lo siento, ha ocurrido un error: ${errorMessage}` }]);
        } finally {
            setIsAiLoading(false);
        }
    }
    
    const handleLinodeAction = async (action: 'create' | 'reboot' | 'clone', serverId?: string) => {
        setIsAiLoading(true);
        const actionText = action === 'create' ? 'Creando' : action === 'reboot' ? 'Reiniciando' : 'Clonando';
        toast({ title: `${actionText} servidor...`, description: 'Enviando petición a la API de Linode.' });

        try {
            const result = await manageLinodeServer({ action, serverId });
            if (result.success) {
                toast({ title: 'Éxito', description: result.message });
            } else {
                throw new Error(result.message);
            }
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : "Error desconocido";
            toast({ variant: 'destructive', title: 'Error en la API de Linode', description: errorMessage });
        } finally {
            setIsAiLoading(false);
        }
    }


    const handleSendResponse = (channel: 'ticket' | 'email' | 'note') => {
        if (newResponse.trim() === '') return;
        const channelText = channel === 'ticket' ? 'como respuesta en el ticket' : channel === 'email' ? 'por email' : 'como nota interna';
        console.log(`Sending response for ticket ${ticketId} via ${channel}: ${newResponse}`);
        toast({ title: "Acción Registrada", description: `Tu mensaje se ha guardado ${channelText}.` });
        setNewResponse("");
    }
    
    const handleContactAction = (type: 'call' | 'whatsapp_call' | 'whatsapp_message') => {
        if (!ticket) return;

        let actionDescription = "";
        let url = "";

        switch(type) {
            case 'call':
                actionDescription = `Iniciando llamada a ${ticket.clientPhone}...`;
                url = `tel:${ticket.clientPhone}`;
                window.location.href = url;
                break;
            case 'whatsapp_call':
                actionDescription = `Iniciando llamada de WhatsApp a ${ticket.clientPhone}...`;
                url = `https://wa.me/${ticket.clientPhone.replace(/\s/g, '')}?call=1`;
                window.open(url, '_blank');
                break;
            case 'whatsapp_message':
                actionDescription = `Enviando mensaje de WhatsApp a ${ticket.clientPhone}...`;
                const text = `Hola, te escribo desde el equipo de soporte de Synergy en relación al ticket #${ticket.id}: "${ticket.subject}".`;
                url = `https://wa.me/${ticket.clientPhone.replace(/\s/g, '')}?text=${encodeURIComponent(text)}`;
                window.open(url, '_blank');
                break;
        }

        toast({ title: 'Acción de Contacto', description: actionDescription });
    }

    const handleBackupAndEdit = async () => {
        setIsBackingUp(true);
        toast({
            title: "Creando copia de seguridad...",
            description: "No realices ninguna acción hasta que finalice el respaldo.",
        });
        
        await new Promise(resolve => setTimeout(resolve, 3000));
        
        setIsBackingUp(false);
        toast({
            title: "Copia de Seguridad Creada",
            description: "Ya puedes proceder a editar el código del cliente de forma segura.",
            variant: "default",
            className: "bg-green-100 dark:bg-green-900 border-green-500",
        });
    }

    const handleRevert = () => {
        toast({
            title: "Restaurando copia de seguridad...",
            description: "Se están revirtiendo los últimos cambios.",
        });
    }
    
    const handleDownloadLogs = (source: 'app' | 'vicidial') => {
        toast({
            title: `Solicitando Logs de ${source === 'app' ? 'Aplicación' : 'Vicidial'}`,
            description: "La descarga comenzará en breve..."
        });
    }


     if (!ticket) {
        return <div className="p-8">Cargando datos del ticket...</div>;
    }

    const getStatusBadgeVariant = (status: string) => {
        switch (status) {
            case 'Abierto': return 'destructive';
            case 'En Progreso': return 'secondary';
            case 'Resuelto': return 'default';
            default: return 'outline';
        }
    }

    return (
        <div className="flex-1 space-y-6">
            <div className="flex items-center gap-4">
                <Button variant="outline" size="icon" onClick={() => router.push('/super-admin/soporte')}>
                    <ArrowLeft className="h-4 w-4" />
                </Button>
                <div>
                    <h1 className="text-2xl font-bold">{ticket.subject}</h1>
                    <p className="text-muted-foreground">Ticket #{ticket.id} - Cliente: {ticket.client}</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                 <div className="lg:col-span-2 space-y-6">
                    <Card>
                        <CardHeader><CardTitle>Redactar Respuesta o Nota Interna</CardTitle></CardHeader>
                        <CardContent>
                             <Textarea 
                                placeholder="Escribe tu respuesta para el cliente o una nota interna..."
                                className="min-h-[150px]"
                                value={newResponse}
                                onChange={(e) => setNewResponse(e.target.value)}
                             />
                             <div className="flex justify-end gap-2 mt-4">
                                <Button variant="secondary" onClick={() => handleSendResponse('note')}>Añadir Nota Interna</Button>
                                <Button onClick={() => handleSendResponse('ticket')}><Send className="mr-2 h-4 w-4"/> Enviar como Ticket/Email</Button>
                             </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader><CardTitle>Historial de la Conversación</CardTitle></CardHeader>
                        <CardContent className="space-y-6">
                            {ticket.history.map((entry, index) => (
                                <div key={index} className="flex gap-3">
                                    <div className="flex-shrink-0">
                                        <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center">
                                            <User className="h-5 w-5 text-muted-foreground"/>
                                        </div>
                                    </div>
                                    <div className="flex-1 border rounded-lg p-3 bg-background">
                                        <div className="flex justify-between items-center mb-1">
                                            <p className="font-semibold text-sm">{entry.user}</p>
                                            <p className="text-xs text-muted-foreground flex items-center gap-1">
                                                <Clock className="h-3 w-3"/>
                                                {new Date(entry.date).toLocaleString('es-ES')}
                                            </p>
                                        </div>
                                        <p className="text-sm">{entry.content}</p>
                                    </div>
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                 </div>
                 <div className="lg:col-span-1 space-y-6">
                    <Card>
                        <CardHeader><CardTitle>Detalles del Ticket</CardTitle></CardHeader>
                        <CardContent className="space-y-4">
                            <div><Label>Estado</Label><Badge variant={getStatusBadgeVariant(ticket.status) as any}>{ticket.status}</Badge></div>
                             <div><Label>Prioridad</Label><Badge variant={ticket.priority === 'Alta' ? 'destructive' : 'secondary'}>{ticket.priority}</Badge></div>
                            <div><Label>Fecha de Apertura</Label><p className="font-medium">{new Date(ticket.date).toLocaleDateString('es-ES')}</p></div>
                             <div>
                                <Label>Archivos Adjuntos</Label>
                                <div className="mt-1">
                                    <Button variant="outline" size="sm" className="w-full"><Paperclip className="mr-2 h-4 w-4"/> logs_cliente.zip</Button>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader><CardTitle>Acciones de Contacto Rápido</CardTitle></CardHeader>
                        <CardContent className="space-y-2">
                             <Button className="w-full justify-start gap-2" variant="outline" onClick={() => handleContactAction('call')}>
                                <Phone className="h-4 w-4"/> Llamar a {ticket.clientPhone}
                            </Button>
                            <Button className="w-full justify-start gap-2" variant="outline" onClick={() => handleContactAction('whatsapp_message')}>
                                <MessageSquare className="h-4 w-4"/> Enviar WhatsApp
                            </Button>
                             <Button className="w-full justify-start gap-2" variant="outline" onClick={() => handleContactAction('whatsapp_call')}>
                                <Phone className="h-4 w-4"/> Llamar por WhatsApp
                            </Button>
                        </CardContent>
                    </Card>

                    <Card className="bg-blue-50 dark:bg-blue-900/20 border-blue-500">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-base text-blue-700 dark:text-blue-300"><Bot /> Asistente de IA</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3 flex flex-col">
                            <div className="flex-grow p-3 rounded-md bg-background h-48 overflow-y-auto space-y-3">
                               {aiChatHistory.map((msg, index) => (
                                   <div key={index} className={`flex items-start gap-2 ${msg.user === 'agent' ? 'justify-end' : ''}`}>
                                       {msg.user === 'ai' && <Bot className="h-5 w-5 text-primary flex-shrink-0"/>}
                                       <p className={`p-2 rounded-lg text-sm ${msg.user === 'agent' ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                                            {msg.text}
                                       </p>
                                   </div>
                               ))}
                               {isAiLoading && <div className="flex justify-start"><Loader2 className="h-5 w-5 animate-spin text-primary"/></div>}
                            </div>
                            <div className="flex items-center gap-2">
                                <Input 
                                    placeholder="Pregunta a la IA..."
                                    value={agentQuery}
                                    onChange={(e) => setAgentQuery(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && handleSendToAI()}
                                />
                                <Button variant="ghost" size="icon" onClick={toggleListen} className={isListening ? "bg-destructive text-white" : ""}>
                                    {isListening ? <Square className="h-4 w-4" /> : <Mic className="h-4 w-4"/>}
                                </Button>
                                <Button onClick={handleSendToAI} size="icon" disabled={isAiLoading}><Send className="h-4 w-4"/></Button>
                            </div>
                        </CardContent>
                    </Card>

                     <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2"><Shield/> Acciones de Soporte Avanzado</CardTitle>
                        </CardHeader>
                         <CardContent className="space-y-3">
                            <Tabs defaultValue="logs">
                                <TabsList className="grid w-full grid-cols-3">
                                    <TabsTrigger value="logs">Logs</TabsTrigger>
                                    <TabsTrigger value="servidores">Servidores</TabsTrigger>
                                    <TabsTrigger value="codigo">Código</TabsTrigger>
                                </TabsList>
                                <TabsContent value="logs" className="pt-4 space-y-2">
                                    <Button variant="outline" className="w-full" onClick={() => handleDownloadLogs('app')}><FileDown className="mr-2 h-4 w-4"/> Logs de Aplicación</Button>
                                    <Button variant="outline" className="w-full" onClick={() => handleDownloadLogs('vicidial')}><FileDown className="mr-2 h-4 w-4"/> Logs de Vicidial</Button>
                                </TabsContent>
                                <TabsContent value="servidores" className="pt-4 space-y-2">
                                    {hasPermission('support-server-management') ? (
                                        <>
                                            <Button variant="outline" className="w-full justify-start gap-2" onClick={() => handleLinodeAction('create')} disabled={isAiLoading}><Server className="h-4 w-4 text-green-500"/>Crear Nuevo Servidor</Button>
                                            <Button variant="outline" className="w-full justify-start gap-2" onClick={() => handleLinodeAction('clone', 'server-123')} disabled={isAiLoading}><Clone className="h-4 w-4 text-blue-500"/>Clonar Servidor Actual</Button>
                                            <Button variant="destructive" className="w-full justify-start gap-2" onClick={() => handleLinodeAction('reboot', 'server-123')} disabled={isAiLoading}><Power className="h-4 w-4"/>Reiniciar Servidor</Button>
                                        </>
                                    ) : <p className="text-xs text-muted-foreground text-center p-4">No tienes permisos para gestionar servidores.</p>}
                                </TabsContent>
                                <TabsContent value="codigo" className="pt-4 space-y-2">
                                    <Button variant="outline" className="w-full justify-start gap-2"><Code className="mr-2 h-4 w-4"/> Acceder al Código del Cliente</Button>
                                    <Button variant="destructive" className="w-full" onClick={handleBackupAndEdit} disabled={isBackingUp}>{isBackingUp ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <HardDrive className="mr-2 h-4 w-4"/>}{isBackingUp ? "Respaldo en ejecución..." : "Backup y Editar Código"}</Button>
                                    <Button variant="secondary" className="w-full" disabled={isBackingUp} onClick={handleRevert}><RefreshCcw className="mr-2 h-4 w-4"/> Revertir Cambios</Button>
                                </TabsContent>
                            </Tabs>
                         </CardContent>
                    </Card>
                 </div>
            </div>
        </div>
    );
}

