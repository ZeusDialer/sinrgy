

"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PlusCircle, Edit, Trash2, FileText, Code } from "lucide-react";
import { getDocumentTemplates, type DocumentTemplate } from "@/services/documents";
import { DocumentEditorDialog } from "@/components/document-editor-dialog";

export default function GestionDocumentosOficialesPage() {
    const [templates, setTemplates] = React.useState<DocumentTemplate[]>([]);
    const [loading, setLoading] = React.useState(true);
    const [isDialogOpen, setIsDialogOpen] = React.useState(false);
    const [editingTemplate, setEditingTemplate] = React.useState<DocumentTemplate | null>(null);

    React.useEffect(() => {
        async function loadTemplates() {
            setTemplates(await getDocumentTemplates());
            setLoading(false);
        }
        loadTemplates();
    }, []);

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
        return <div className="p-4 md:p-8">Cargando plantillas...</div>;
    }

    return (
        <>
            <div className="flex-1 space-y-6 p-4 md:p-8">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold">Gestión de Documentos Oficiales</h1>
                        <p className="text-muted-foreground">
                            Crea y edita las plantillas para contratos, amonestaciones y otras comunicaciones.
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
