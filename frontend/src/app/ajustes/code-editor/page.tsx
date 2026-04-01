
"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Code, File, Save, Loader2, AlertCircle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

// This is a simplified mock of the file system. In a real app, this would be a server call.
const mockFileTree = [
    { path: 'src/app/page.tsx', isEditable: true },
    { path: 'src/app/layout.tsx', isEditable: true },
    { path: 'src/components/main-layout.tsx', isEditable: true },
    { path: 'src/context/auth-context.tsx', isEditable: true },
    { path: 'src/globals.css', isEditable: true },
    { path: 'tailwind.config.ts', isEditable: true },
    { path: 'package.json', isEditable: true },
    { path: 'next.config.ts', isEditable: true },
];

export default function CodeEditorPage() {
    const { toast } = useToast();
    const [selectedFile, setSelectedFile] = React.useState('');
    const [fileContent, setFileContent] = React.useState('');
    const [isLoading, setIsLoading] = React.useState(false);
    const [isSaving, setIsSaving] = React.useState(false);

    const handleFileChange = async (filePath: string) => {
        setSelectedFile(filePath);
        setIsLoading(true);
        setFileContent('');
        
        // Simulating an API call to fetch file content
        try {
            // In a real app, you would make an API call like:
            // const response = await fetch(`/api/file?path=${filePath}`);
            // const data = await response.json();
            // setFileContent(data.content);
            
            // Mock implementation
            await new Promise(resolve => setTimeout(resolve, 500));
            setFileContent(`// Contenido de ejemplo para ${filePath}\n// En un editor real, aquí aparecería el código del fichero.`);
            
        } catch (error) {
            toast({
                variant: 'destructive',
                title: 'Error al cargar el fichero',
                description: 'No se pudo obtener el contenido del archivo seleccionado.'
            });
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleSave = () => {
        if (!selectedFile) {
            toast({ variant: 'destructive', title: 'Error', description: 'No hay ningún archivo seleccionado para guardar.' });
            return;
        }
        setIsSaving(true);
        console.log(`Guardando cambios en ${selectedFile}:`, fileContent);

        // Simulate API call to save file
        setTimeout(() => {
            toast({
                title: 'Archivo Guardado',
                description: `Los cambios en ${selectedFile} se han guardado correctamente.`
            });
            setIsSaving(false);
        }, 1500);
    }

    return (
        <div className="flex-1 space-y-6 p-4 md:p-8">
             <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold">Editor de Código</h1>
                    <p className="text-muted-foreground">
                        Modifica ficheros de la aplicación directamente desde la interfaz.
                    </p>
                </div>
            </div>

             <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>¡Zona de Alto Riesgo!</AlertTitle>
                <AlertDescription>
                    Modificar el código fuente directamente puede causar errores inesperados o romper la aplicación. Procede con extrema precaución.
                </AlertDescription>
            </Alert>
            
            <Card>
                <CardHeader>
                    <div className="flex justify-between items-center">
                        <div className="flex items-center gap-2">
                            <File className="h-5 w-5"/>
                            <Select onValueChange={handleFileChange} value={selectedFile}>
                                <SelectTrigger className="w-[350px]">
                                    <SelectValue placeholder="Selecciona un fichero para editar..." />
                                </SelectTrigger>
                                <SelectContent>
                                    {mockFileTree.map(file => (
                                        <SelectItem key={file.path} value={file.path} disabled={!file.isEditable}>
                                            {file.path}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <Button onClick={handleSave} disabled={!selectedFile || isSaving}>
                            {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <Save className="mr-2 h-4 w-4" />}
                            Guardar Cambios
                        </Button>
                    </div>
                </CardHeader>
                <CardContent>
                    {isLoading ? (
                        <div className="flex items-center justify-center h-96">
                            <Loader2 className="h-8 w-8 animate-spin text-primary"/>
                        </div>
                    ) : (
                         <Textarea 
                            value={fileContent} 
                            onChange={(e) => setFileContent(e.target.value)}
                            placeholder="Selecciona un fichero para ver su contenido aquí..."
                            className="min-h-[60vh] font-mono text-xs"
                            disabled={!selectedFile}
                        />
                    )}
                </CardContent>
            </Card>
        </div>
    );
}

