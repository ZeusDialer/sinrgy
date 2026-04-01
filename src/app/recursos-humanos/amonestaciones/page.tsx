
"use client";

import * as React from "react";
import { format } from "date-fns";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PlusCircle, FileWarning, Eye, Download, Upload, Edit } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { getAmonestaciones, getEmployees, type Amonestacion } from "@/services/documents";
import { AmonestacionCreationDialog } from "@/components/amonestacion-creation-dialog";

export default function GestionDocumentosEnviadosPage() {
    const [amonestaciones, setAmonestaciones] = React.useState<Amonestacion[]>([]);
    const [employees, setEmployees] = React.useState<any[]>([]);
    const [loading, setLoading] = React.useState(true);
    const [isDialogOpen, setIsDialogOpen] = React.useState(false);

    React.useEffect(() => {
        async function loadData() {
            setAmonestaciones(await getAmonestaciones());
            setEmployees(await getEmployees());
            setLoading(false);
        }
        loadData();
    }, []);

    const handleCreateAmonestacion = (newAmonestacion: Amonestacion) => {
        setAmonestaciones(prev => [newAmonestacion, ...prev]);
    }

    if (loading) {
        return <div className="p-4 md:p-8">Cargando datos...</div>;
    }

    return (
        <>
            <div className="flex-1 space-y-6 p-4 md:p-8">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold">Gestión de Documentos Oficiales</h1>
                        <p className="text-muted-foreground">
                            Gestiona y consulta el historial de documentos enviados a los empleados.
                        </p>
                    </div>
                    <Button onClick={() => setIsDialogOpen(true)}>
                        <PlusCircle className="mr-2 h-4 w-4" />
                        Enviar Nuevo Documento
                    </Button>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>Historial de Documentos Enviados</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Empleado</TableHead>
                                    <TableHead>Fecha</TableHead>
                                    <TableHead>Tipo de Documento</TableHead>
                                    <TableHead>Plantilla Usada</TableHead>
                                    <TableHead>Estado</TableHead>
                                    <TableHead className="text-right">Acciones</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {amonestaciones.map(a => (
                                    <TableRow key={a.id}>
                                        <TableCell className="font-medium">{employees.find(e => e.id === a.employeeId)?.name}</TableCell>
                                        <TableCell>{format(new Date(a.date), "dd/MM/yyyy")}</TableCell>
                                        <TableCell>
                                            <Badge variant={a.type === 'Grave' ? 'destructive' : a.type === 'Leve' ? 'secondary' : 'outline'}>
                                                {a.type === 'Leve' || a.type === 'Grave' ? `Amonestación ${a.type}` : a.type}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>{a.templateUsed}</TableCell>
                                        <TableCell>
                                            <Badge variant={a.signed ? 'default' : 'destructive'} className={a.signed ? 'bg-green-600' : ''}>
                                                {a.signed ? 'Firmado' : 'Pendiente de Firma'}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right flex items-center justify-end gap-1">
                                            <Button variant="ghost" size="icon"><Eye className="h-4 w-4" /></Button>
                                            <Button variant="ghost" size="icon"><Download className="h-4 w-4" /></Button>
                                            <Button variant="ghost" size="icon"><Upload className="h-4 w-4" /></Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </div>

            <AmonestacionCreationDialog
                open={isDialogOpen}
                onOpenChange={setIsDialogOpen}
                onSave={handleCreateAmonestacion}
            />
        </>
    );
}
