
"use client";

import * as React from "react";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { PlusCircle, UserCheck, UserX, Mic, Mail, Phone, Link as LinkIcon, Briefcase, MoreHorizontal } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription, DialogClose } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { GuidedInterviewPanel } from "@/components/guided-interview-panel";
import type { InterviewData } from "@/services/entrevistas";
import { getCandidates, createCandidate, hireCandidate, type Candidate, type CandidateStatus } from "@/services/recruitment";
import CandidateTrialDashboard from "@/components/CandidateTrialDashboard";
import { useAuth } from "@/context/auth-context";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { TestTakingDialog } from "@/components/TestTakingDialog";
import CandidatePanel from "@/components/CandidatePanel";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { MessageCreationDialog } from "@/components/message-creation-dialog";


function CandidateCreationDialog({ open, onOpenChange, onSave }: { open: boolean, onOpenChange: (open: boolean) => void, onSave: (data: Omit<Candidate, "id" | "rol" | "progress" | "preselected">) => void }) {
    const [formData, setFormData] = React.useState({ nombre: '', email: '', telefono: ''});
    const handleSubmit = () => {
        onSave(formData);
        setFormData({ nombre: '', email: '', telefono: ''});
    }
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader><DialogTitle>Añadir Nuevo Candidato</DialogTitle></DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="space-y-2"><Label htmlFor="nombre">Nombre</Label><Input id="nombre" value={formData.nombre} onChange={(e) => setFormData(f => ({...f, nombre: e.target.value}))}/></div>
                    <div className="space-y-2"><Label htmlFor="email">Email</Label><Input id="email" value={formData.email} onChange={(e) => setFormData(f => ({...f, email: e.target.value}))}/></div>
                    <div className="space-y-2"><Label htmlFor="telefono">Teléfono</Label><Input id="telefono" value={formData.telefono} onChange={(e) => setFormData(f => ({...f, telefono: e.target.value}))}/></div>
                </div>
                <DialogFooter><Button onClick={handleSubmit}>Guardar Candidato</Button></DialogFooter>
            </DialogContent>
        </Dialog>
    )
}

function ApplicationLinkDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
    const { toast } = useToast();
    const applicationUrl = typeof window !== "undefined" ? `${window.location.origin}/ofertas/empleo/agente-ventas` : "";

    const copyLink = () => {
        navigator.clipboard.writeText(applicationUrl);
        toast({ title: "Enlace Copiado", description: "Ya puedes pegar el enlace para compartirlo." });
    };
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Compartir Enlace de Postulación</DialogTitle>
                    <DialogDescription>
                        Copia y envía este enlace a los candidatos para que puedan rellenar el formulario de postulación.
                    </DialogDescription>
                </DialogHeader>
                <div className="flex items-center space-x-2 my-4">
                    <Input id="link" value={applicationUrl} readOnly />
                    <Button onClick={copyLink}>Copiar</Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}

function HireCandidateDialog({ open, onOpenChange, candidate, onConfirm }: { open: boolean; onOpenChange: (open: boolean) => void; candidate: Candidate | null; onConfirm: (candidateId: number, newRole: 'Comercial Interno' | 'Comercial Externo') => void; }) {
    const [newRole, setNewRole] = React.useState<'Comercial Interno' | 'Comercial Externo'>('Comercial Interno');
    
    if (!candidate) return null;

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Confirmar Contratación de {candidate.nombre}</DialogTitle>
                    <DialogDescription>
                        Selecciona el rol final para este candidato. Al confirmar, su estado cambiará a "Contratado" y estará disponible para ser asignado a equipos de ventas.
                    </DialogDescription>
                </DialogHeader>
                <div className="py-4 space-y-2">
                    <Label htmlFor="new-role">Rol del Comercial</Label>
                    <Select value={newRole} onValueChange={(value) => setNewRole(value as any)}>
                        <SelectTrigger id="new-role">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="Comercial Interno">Comercial Interno</SelectItem>
                            <SelectItem value="Comercial Externo">Comercial Externo</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
                <DialogFooter>
                    <DialogClose asChild>
                        <Button variant="ghost">Cancelar</Button>
                    </DialogClose>
                    <Button onClick={() => onConfirm(candidate.id, newRole)}>
                        <UserCheck className="mr-2 h-4 w-4" />
                        Confirmar y Contratar
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}


export default function ReclutamientoPage() {
    const { toast } = useToast();
    const { user, currentRole } = useAuth();
    const [candidates, setCandidates] = React.useState<Candidate[]>([]);
    const [selectedCandidate, setSelectedCandidate] = React.useState<Candidate | null>(null);
    const [statusFilter, setStatusFilter] = React.useState<CandidateStatus | 'Todos'>('Todos');
    const [isAddCandidateDialogOpen, setIsAddCandidateDialogOpen] = React.useState(false);
    const [isHireDialogOpen, setIsHireDialogOpen] = React.useState(false);
    const [isLinkDialogOpen, setIsLinkDialogOpen] = React.useState(false);
    const [isInterviewPanelOpen, setIsInterviewPanelOpen] = React.useState(false);
    const [currentInterview, setCurrentInterview] = React.useState<InterviewData | null>(null);
    const [isMsgDialogOpen, setIsMsgDialogOpen] = React.useState(false);
    const [msgDialogProps, setMsgDialogProps] = React.useState<any>({});


    React.useEffect(() => {
        async function loadCandidates() {
            try {
                const data = await getCandidates();
                setCandidates(data);
                if (data.length > 0 && !selectedCandidate) {
                    setSelectedCandidate(data[0]);
                }
            } catch (error) {
                toast({ variant: "destructive", title: "Error", description: "No se pudieron cargar los candidatos." });
            }
        }
        loadCandidates();
    }, [selectedCandidate, toast]);
    
    const filteredCandidates = React.useMemo(() => {
        if (statusFilter === 'Todos') {
            return candidates;
        }
        return candidates.filter(c => c.rol === statusFilter);
    }, [candidates, statusFilter]);

    const handleAddCandidate = async (data: Omit<Candidate, "id" | "rol" | "progress" | "preselected">) => { const newCandidate = await createCandidate(data); setCandidates(prev => [newCandidate, ...prev]); setIsAddCandidateDialogOpen(false); }
    const handleStartPhoneInterview = (candidate: Candidate) => { setCurrentInterview({ candidateId: candidate.id, candidateName: candidate.nombre, type: 'phone_interview', }); setIsInterviewPanelOpen(true); }

    const handleHireCandidate = async (candidateId: number, newRole: 'Comercial Interno' | 'Comercial Externo') => {
        try {
            await hireCandidate(candidateId, newRole);
            setCandidates(prev => prev.map(c => c.id === candidateId ? { ...c, rol: 'Contratado' } : c));
            toast({ title: 'Candidato Contratado', description: `${selectedCandidate?.nombre} ahora es un ${newRole}.` });
            setIsHireDialogOpen(false);
        } catch (error) {
            toast({ variant: 'destructive', title: 'Error', description: 'No se pudo completar la contratación.' });
        }
    }
    
     const handleContact = (candidate: Candidate, type: 'email' | 'whatsapp') => {
        if (type === 'email') {
            setMsgDialogProps({ initialTo: [candidate.email], initialSubject: `Contacto - Proceso de Selección` });
            setIsMsgDialogOpen(true);
        } else {
            if (candidate.telefono) {
                window.open(`https://wa.me/${candidate.telefono.replace(/\s+/g, '')}`, '_blank');
            } else {
                toast({ variant: 'destructive', title: 'Error', description: 'El candidato no tiene un número de teléfono.' });
            }
        }
    };

    const handleSendAppLink = (candidate: Candidate) => {
        const applicationUrl = typeof window !== "undefined" ? `${window.location.origin}/ofertas/empleo/agente-ventas` : "";
        const subject = "Invitación a nuestro proceso de selección en Synergy";
        const body = `Hola ${candidate.nombre},

Gracias por tu interés en formar parte de nuestro equipo en Synergy Sales Hub.

Para continuar con el proceso, por favor, completa nuestro formulario de postulación inicial a través del siguiente enlace:
${applicationUrl}

¡Esperamos recibir tu postulación!

Un saludo,
El equipo de RRHH de Synergy Sales Hub`;
        
        setMsgDialogProps({
            initialTo: [candidate.email],
            initialSubject: subject,
            initialBody: body,
        });
        setIsMsgDialogOpen(true);
    };

    const getStatusBadge = (status: CandidateStatus) => { switch (status) { case 'Postulante': return <Badge variant="secondary">Postulante</Badge>; case 'Entrevistado': return <Badge className="bg-blue-500 hover:bg-blue-600 text-white">Entrevistado</Badge>; case 'En Pruebas': return <Badge className="bg-yellow-500 hover:bg-yellow-600 text-white">En Pruebas</Badge>; case 'Contratado': return <Badge className="bg-green-600 hover:bg-green-700 text-white">Contratado</Badge>; case 'Descartado': return <Badge variant="destructive">Descartado</Badge>; default: return <Badge>{status}</Badge>; } }
    
     if (currentRole === 'Vendedor en Pruebas') {
        const self = candidates.find(c => c.email === user?.email);
        if (!self) return <div className="p-4">Cargando datos del candidato...</div>;
        return <CandidateTrialDashboard candidateId={String(self.id)} />;
    }

    return (
        <>
        <div className="flex-1 space-y-6 p-4 md:p-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold">Portal de Reclutamiento y Selección</h1>
                    <p className="text-muted-foreground">Gestiona el ciclo de vida de los candidatos, desde la postulación hasta la contratación.</p>
                </div>
                <div className="flex items-center gap-2">
                    <Button variant="outline" onClick={() => setIsLinkDialogOpen(true)}><LinkIcon className="mr-2 h-4 w-4" />Ver Página de Postulación</Button>
                    <Button onClick={() => setIsAddCandidateDialogOpen(true)}><PlusCircle className="mr-2 h-4 w-4"/> Añadir Candidato</Button>
                </div>
            </div>

            <div className="space-y-6">
                <Card>
                    <CardHeader>
                        <div className="flex justify-between items-center">
                            <CardTitle>Candidatos</CardTitle>
                            <div className="w-48">
                            <Select value={statusFilter} onValueChange={(value) => setStatusFilter(value as any)}>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Todos">Todos los Estados</SelectItem>
                                    <SelectItem value="Postulante">Postulante</SelectItem>
                                    <SelectItem value="Entrevistado">Entrevistado</SelectItem>
                                    <SelectItem value="En Pruebas">En Pruebas</SelectItem>
                                    <SelectItem value="Contratado">Contratado</SelectItem>
                                    <SelectItem value="Descartado">Descartado</SelectItem>
                                </SelectContent>
                            </Select>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="w-[20%]">Nombre</TableHead>
                                    <TableHead className="w-[15%]">Teléfono</TableHead>
                                    <TableHead className="w-[20%]">Email</TableHead>
                                    <TableHead>Estado</TableHead>
                                    <TableHead className="w-[15%]">Progreso del Proceso</TableHead>
                                    <TableHead className="text-center w-[5%]">Acciones</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredCandidates.map(c => (
                                    <TableRow key={c.id} className="cursor-pointer" onClick={() => setSelectedCandidate(c)} data-state={selectedCandidate?.id === c.id ? "selected" : ""}>
                                        <TableCell className="font-medium">{c.nombre}</TableCell>
                                        <TableCell>{c.telefono}</TableCell>
                                        <TableCell>{c.email}</TableCell>
                                        <TableCell>{getStatusBadge(c.rol)}</TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                <Progress value={c.progress} className="w-24" />
                                                <span className="text-xs text-muted-foreground">{c.progress}%</span>
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-center">
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button variant="ghost" size="icon" onClick={(e) => e.stopPropagation()}>
                                                        <MoreHorizontal className="h-4 w-4" />
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end">
                                                    <DropdownMenuItem onClick={() => handleStartPhoneInterview(c)}><Mic className="mr-2 h-4 w-4"/>Entrevista Telefónica</DropdownMenuItem>
                                                    <DropdownMenuItem onClick={() => handleContact(c, 'email')}><Mail className="mr-2 h-4 w-4"/>Enviar Email</DropdownMenuItem>
                                                    <DropdownMenuItem onClick={() => handleContact(c, 'whatsapp')}><Phone className="mr-2 h-4 w-4"/>Enviar WhatsApp</DropdownMenuItem>
                                                    <DropdownMenuItem onClick={() => handleSendAppLink(c)}><LinkIcon className="mr-2 h-4 w-4"/>Enviar Enlace Postulación</DropdownMenuItem>
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                       </Table>
                    </CardContent>
                </Card>

                {selectedCandidate ? (
                    <CandidatePanel candidateId={String(selectedCandidate.id)} />
                ) : (<Card className="flex items-center justify-center h-full min-h-[300px]"><p className="text-muted-foreground">Selecciona un candidato para ver sus detalles</p></Card>)}
            </div>
        </div>

        <CandidateCreationDialog open={isAddCandidateDialogOpen} onOpenChange={setIsAddCandidateDialogOpen} onSave={handleAddCandidate}/>
        <ApplicationLinkDialog open={isLinkDialogOpen} onOpenChange={setIsLinkDialogOpen}/>
        <HireCandidateDialog open={isHireDialogOpen} onOpenChange={setIsHireDialogOpen} candidate={selectedCandidate} onConfirm={handleHireCandidate} />
        <GuidedInterviewPanel
            key={currentInterview?.candidateId}
            open={isInterviewPanelOpen}
            onOpenChange={setIsInterviewPanelOpen}
            interviewData={currentInterview}
            onInterviewComplete={(result) => {
                setIsInterviewPanelOpen(false);
                toast({ title: 'Entrevista Finalizada', description: `Análisis IA: ${result.affirmations} afirmativas, ${result.negations} negativas.`})
            }}
        />
        <MessageCreationDialog 
            open={isMsgDialogOpen}
            onOpenChange={setIsMsgDialogOpen}
            initialTo={msgDialogProps.initialTo}
            initialSubject={msgDialogProps.initialSubject}
            initialBody={msgDialogProps.initialBody}
        />
        </>
    );
}
