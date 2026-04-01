
"use client";

import * as React from "react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { History, GitCommit, CheckCircle, AlertCircle, ServerCrash } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

// Mock data for restore points and system logs
const systemEvents = [
  { id: 'evt-001', type: 'Version', description: 'Versión estable inicial antes de la reestructuración del monorepo.', date: new Date('2024-08-20T10:00:00Z'), status: 'Estable' },
  { id: 'err-001', type: 'Error IA', description: 'Fallo al llamar al modelo gemini-1.5-flash. Razón: API key inválida o permisos insuficientes.', date: new Date('2024-08-21T11:30:00Z'), status: 'Crítico' },
  { id: 'evt-002', type: 'Version', description: 'Implementación del panel de análisis estratégico.', date: new Date('2024-08-18T15:30:00Z'), status: 'Estable' },
  { id: 'err-002', type: 'Error API', description: 'La API de Zeus (non_agent_api.php) devolvió un error 500.', date: new Date('2024-08-21T12:00:00Z'), status: 'Error' },
  { id: 'evt-003', type: 'Version', description: 'Añadido módulo de gamificación.', date: new Date('2024-08-15T09:00:00Z'), status: 'Estable' },
];

export default function RestoreAndLogsPage() {
    const { toast } = useToast();
    const [selectedVersion, setSelectedVersion] = React.useState<(typeof systemEvents)[0] | null>(null);
    const [isConfirmOpen, setIsConfirmOpen] = React.useState(false);

    const handleRestoreClick = (event: (typeof systemEvents)[0]) => {
        if (event.type !== 'Version') {
            toast({ variant: 'destructive', title: 'Acción no válida', description: 'Solo se pueden restaurar los puntos de tipo "Versión".'});
            return;
        }
        setSelectedVersion(event);
        setIsConfirmOpen(true);
    };
    
    const handleConfirmRestore = () => {
        if (selectedVersion) {
            console.log(`Restaurando a la versión: ${selectedVersion.id}`);
            toast({
                title: "Restauración en Progreso",
                description: `Se está restaurando la versión estable. La aplicación se reiniciará.`,
            });
        }
        setIsConfirmOpen(false);
        setSelectedVersion(null);
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'Estable': return <CheckCircle className="h-4 w-4 text-green-600"/>;
            case 'Crítico': return <ServerCrash className="h-4 w-4 text-red-600"/>;
            case 'Error': return <AlertCircle className="h-4 w-4 text-yellow-500"/>;
            default: return <GitCommit className="h-4 w-4 text-muted-foreground"/>;
        }
    }

    return (
        <>
            <div className="flex-1 space-y-6 p-4 md:p-8">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold">Consola de Logs y Versiones</h1>
                        <p className="text-muted-foreground">
                            Consulta el historial de eventos del sistema y restaura a una versión estable si es necesario.
                        </p>
                    </div>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>Historial de Eventos del Sistema</CardTitle>
                        <CardDescription>
                            Aquí se registran las versiones estables y los errores críticos detectados.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Tipo</TableHead>
                                    <TableHead>Descripción del Evento</TableHead>
                                    <TableHead>Fecha</TableHead>
                                    <TableHead>Estado</TableHead>
                                    <TableHead className="text-right">Acción</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {systemEvents.map((event) => (
                                    <TableRow key={event.id} className={event.type.includes('Error') ? 'bg-destructive/5' : ''}>
                                        <TableCell className="font-mono flex items-center gap-2">
                                            {getStatusIcon(event.status)}
                                            {event.type}
                                        </TableCell>
                                        <TableCell>{event.description}</TableCell>
                                        <TableCell>{format(event.date, "dd/MM/yyyy HH:mm", { locale: es })}</TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                <span className={cn('font-medium', event.status === 'Crítico' && 'text-red-600', event.status === 'Error' && 'text-yellow-600', event.status === 'Estable' && 'text-green-600')}>{event.status}</span>
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            {event.type === 'Version' && (
                                                <Button variant="outline" size="sm" onClick={() => handleRestoreClick(event)}>
                                                    <History className="mr-2 h-4 w-4" />
                                                    Restaurar
                                                </Button>
                                            )}
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </div>
            
            <AlertDialog open={isConfirmOpen} onOpenChange={setIsConfirmOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>¿Estás seguro de que quieres restaurar?</AlertDialogTitle>
                        <AlertDialogDescription>
                            Esta acción revertirá la aplicación al estado de la versión <strong className="font-mono">{selectedVersion?.id.split('-')[1]}</strong>.
                            Esta acción no se puede deshacer.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancelar</AlertDialogCancel>
                        <AlertDialogAction onClick={handleConfirmRestore}>
                            Sí, restaurar a esta versión
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    );
}
