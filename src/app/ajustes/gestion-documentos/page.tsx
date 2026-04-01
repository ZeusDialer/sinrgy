

"use client";

import * as React from "react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PlusCircle, Edit, Trash2, FileText, Code, Search, Download, Eye } from "lucide-react";
import { getDocumentTemplates, getSentDocuments, type DocumentTemplate, type SentDocument } from "@/services/documents";
import { DocumentEditorDialog } from "@/components/document-editor-dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";

export default function GestionPlantillasTextoPage() {
    const [templates, setTemplates] = React.useState<DocumentTemplate[]>([]);
    const [sentDocuments, setSentDocuments] = React.useState<SentDocument[]>([]);
    const [loading, setLoading] = React.useState(true);
    const [isDialogOpen, setIsDialogOpen] = React.useState(false);
    const [editingTemplate, setEditingTemplate] = React.useState<DocumentTemplate | null>(null);
    const [searchTerm, setSearchTerm] = React.useState("");

    React.useEffect(() => {
        async function loadData() {
            setTemplates(await getDocumentTemplates());
            setSentDocuments(await getSentDocuments());
            setLoading(false);
        }
        loadData();
    }, []);
    
    const filteredDocuments = React.useMemo(() => {
        return sentDocuments.filter(doc => 
            doc.companyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            doc.templateUsed.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [sentDocuments, searchTerm]);

    const handleOpenDialog = (template: DocumentTemplate | null = null) => {
        setEditingTemplate(template);
        setIsDialogOpen(true);
    };
    
    const handleSaveTemplate = (savedTemplate: DocumentTemplate) => {
        if(editingTemplate) {
            setTemplates(prev => prev.map(t => t.id === savedTemplate.id ? savedTemplate : t));
        } else {
            setTemplates(prev => [...prev, savedTemplate]);
        }
    }

    if (loading) {
        return <div className="p-4 md:p-8">Cargando plantillas y documentos...</div>;
    }

    return (
        <>
            <div className="flex-1 space-y-6 p-4 md:p-8">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold">Gestión de Plantillas de Texto</h1>
                        <p className="text-muted-foreground">
                            Crea y edita el contenido base para contratos, amonestaciones y otras comunicaciones.
                        </p>
                    </div>
                    <Button onClick={() => handleOpenDialog()}>
                        <PlusCircle className="mr-2 h-4 w-4" />
                        Crear Nueva Plantilla
                    </Button>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>Plantillas de Documentos</CardTitle>
                        <CardDescription>Listado de todos los documentos modelo disponibles en el sistema.</CardDescription>
                    </CardHeader>
                    <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {templates.map(template => (
                            <Card key={template.id}>
                                <CardHeader>
                                    <CardTitle className="text-lg flex items-center gap-2">
                                        <FileText className="h-5 w-5 text-primary" />
                                        {template.name}
                                    </CardTitle>
                                    <CardDescription>Tipo: {template.type}</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-sm text-muted-foreground line-clamp-3">
                                        {template.content.replace(/{{.*?}}/g, '')}
                                    </p>
                                </CardContent>
                                <div className="p-4 pt-0 flex justify-end gap-2">
                                    <Button variant="ghost" size="icon" onClick={() => handleOpenDialog(template)}><Edit className="h-4 w-4" /></Button>
                                    <Button variant="ghost" size="icon" className="text-destructive"><Trash2 className="h-4 w-4" /></Button>
                                </div>
                            </Card>
                        ))}
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Archivo de Documentos Generados</CardTitle>
                        <CardDescription>Historial de todos los documentos enviados y su estado de firma.</CardDescription>
                         <div className="relative pt-4">
                            <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Buscar por empresa o tipo de contrato..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full max-w-sm pl-8"
                            />
                        </div>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Empleado</TableHead>
                                    <TableHead>Empresa</TableHead>
                                    <TableHead>Plantilla (Tipo Contrato)</TableHead>
                                    <TableHead>Fecha de Envío</TableHead>
                                    <TableHead>Estado</TableHead>
                                    <TableHead className="text-right">Acciones</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredDocuments.map(doc => (
                                    <TableRow key={doc.id}>
                                        <TableCell className="font-medium">{doc.employeeName}</TableCell>
                                        <TableCell>{doc.companyName}</TableCell>
                                        <TableCell>{doc.templateUsed}</TableCell>
                                        <TableCell>{format(new Date(doc.date), "dd/MM/yyyy")}</TableCell>
                                        <TableCell>
                                            <Badge variant={doc.signed ? 'default' : 'destructive'} className={doc.signed ? 'bg-green-600' : ''}>
                                                {doc.signed ? 'Firmado' : 'Pendiente'}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right">
                                             <Button variant="ghost" size="icon"><Eye className="h-4 w-4" /></Button>
                                             <Button variant="ghost" size="icon"><Download className="h-4 w-4" /></Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </div>
            <DocumentEditorDialog
                open={isDialogOpen}
                onOpenChange={setIsDialogOpen}
                template={editingTemplate}
                onSave={handleSaveTemplate}
            />
        </>
    );
}
