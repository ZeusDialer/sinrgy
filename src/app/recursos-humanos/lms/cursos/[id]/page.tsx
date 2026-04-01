// src/app/recursos-humanos/lms/cursos/[id]/page.tsx
"use client";
import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { lmsService, type Modulo } from "@/services/lms";
import { useToast } from "@/hooks/use-toast";
import { Edit, PlusCircle, Trash2, Video, FileText, Image as ImageIcon } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function CursoManager() {
  const params = useParams();
  const cursoId = Number(params.id);
  const { toast } = useToast();

  const [curso, setCurso] = useState<any>(null);
  const [modules, setModules] = useState<Modulo[]>([]);
  
  const [editingModule, setEditingModule] = useState<Modulo | null>(null);
  const [modTitle, setModTitle] = useState("");
  const [modContentType, setModContentType] = useState<'TEXT' | 'VIDEO' | 'IMAGE'>('TEXT');
  const [modContent, setModContent] = useState("");

  const [quizTitle, setQuizTitle] = useState("");
  const [selectedModuleForQuiz, setSelectedModuleForQuiz] = useState<number | null>(null);

  useEffect(()=> {
    if (!cursoId) return;
    (async ()=> {
      try {
        const cursoData = await lmsService.getCursoById(cursoId);
        setCurso(cursoData);
        if (cursoData?.modules) {
            setModules(cursoData.modules);
        }
      } catch (error) {
        console.error("Failed to load course data", error);
      }
    })();
  }, [cursoId]);

  const handleEditModule = (module: Modulo) => {
    setEditingModule(module);
    setModTitle(module.titulo);
    setModContentType(module.content_type || 'TEXT');
    setModContent(module.content_url || "");
  };

  const handleCancelEdit = () => {
    setEditingModule(null);
    setModTitle("");
    setModContentType('TEXT');
    setModContent("");
  };

  const handleSaveModule = async () => {
    if (editingModule) {
      // Update existing module
      const updatedModule = await lmsService.updateModule(editingModule.id, { titulo: modTitle, content_type: modContentType, content_url: modContent });
      if (updatedModule) {
        setModules(prev => prev.map(m => m.id === updatedModule.id ? updatedModule : m));
        toast({ title: "Módulo Actualizado", description: `El módulo "${updatedModule.titulo}" ha sido guardado.` });
      }
    } else {
      // Add new module
      const newModule = await lmsService.createModulo({ curso_id: cursoId, titulo: modTitle, content_type: modContentType, content_url: modContent, position: modules.length + 1 });
      setModules(prev => [...prev, newModule]);
      toast({ title: "Módulo Añadido", description: `El módulo "${newModule.titulo}" ha sido añadido al curso.` });
    }
    handleCancelEdit(); // Reset form
  };

  const createQuiz = async () => {
    if (!selectedModuleForQuiz) {
        toast({ variant: 'destructive', title: "Error", description: "Por favor, selecciona un módulo para el quiz." });
        return;
    }
    const created = await lmsService.createQuiz({ modulo_id: selectedModuleForQuiz, title: quizTitle, passing_score: 70 });
    setQuizTitle("");
    toast({ title: "Quiz Creado", description: `El quiz "${created.title}" ha sido creado con éxito.` });
    // In a real app, we would refresh the quiz list for the module
  };
  
  if (!curso) return <div className="p-6">Cargando...</div>

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">Gestión Curso: {curso?.titulo}</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
        <Card>
            <CardHeader>
                <CardTitle>Módulos del Curso</CardTitle>
                <CardDescription>Estos son los módulos que componen el curso. Selecciona uno para editarlo.</CardDescription>
            </CardHeader>
            <CardContent>
                {modules.length > 0 ? (
                    <div className="space-y-2">
                        {modules.map(m => (
                          <div key={m.id} className="flex items-center justify-between p-2 border rounded-md hover:bg-muted/50">
                            <div className="flex items-center gap-2">
                                {m.content_type === 'VIDEO' && <Video className="h-4 w-4 text-muted-foreground" />}
                                {m.content_type === 'IMAGE' && <ImageIcon className="h-4 w-4 text-muted-foreground" />}
                                {m.content_type === 'TEXT' && <FileText className="h-4 w-4 text-muted-foreground" />}
                                <span>{m.titulo}</span>
                            </div>
                            <div className="flex gap-1">
                                <Button variant="ghost" size="icon" onClick={() => handleEditModule(m)}>
                                    <Edit className="h-4 w-4" />
                                </Button>
                                <Button variant="ghost" size="icon" className="text-destructive">
                                    <Trash2 className="h-4 w-4" />
                                </Button>
                            </div>
                          </div>
                        ))}
                    </div>
                ): <p className="text-muted-foreground text-sm text-center py-4">No hay módulos creados para este curso.</p>}
            </CardContent>
        </Card>
        
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>{editingModule ? `Editando Módulo: "${editingModule.titulo}"` : 'Añadir Nuevo Módulo'}</CardTitle>
                </CardHeader>
                 <CardContent className="space-y-4">
                    <Input placeholder="Título del módulo" value={modTitle} onChange={(e)=>setModTitle(e.target.value)} />
                    
                    <div>
                        <Label>Tipo de Contenido</Label>
                         <Select value={modContentType} onValueChange={(value) => setModContentType(value as any)}>
                            <SelectTrigger>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="TEXT">Texto</SelectItem>
                                <SelectItem value="VIDEO">Vídeo (URL)</SelectItem>
                                <SelectItem value="IMAGE">Imagen (URL)</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    
                    {modContentType === 'TEXT' ? (
                      <Textarea placeholder="Contenido del módulo..." className="min-h-[150px]" value={modContent} onChange={(e)=>setModContent(e.target.value)} />
                    ) : (
                      <Input placeholder="URL del vídeo o imagen" value={modContent} onChange={(e)=>setModContent(e.target.value)} />
                    )}
                    
                    <div className="flex justify-end gap-2">
                        {editingModule && <Button variant="ghost" onClick={handleCancelEdit}>Cancelar Edición</Button>}
                        <Button onClick={handleSaveModule}>
                            {editingModule ? "Actualizar Módulo" : <><PlusCircle className="mr-2 h-4 w-4"/>Añadir Módulo</>}
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </div>
      </div>

       <Card>
        <CardHeader>
            <CardTitle>Gestión de Quizzes</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
            <div>
                <Label className="font-semibold block mb-2">Crear Nuevo Quiz</Label>
                 <Input className="mb-2" placeholder="Título del quiz" value={quizTitle} onChange={(e)=>setQuizTitle(e.target.value)} />
                <div className="flex gap-2 flex-wrap">
                  <p className="w-full text-sm text-muted-foreground">Asignar a módulo:</p>
                  {modules.map(m => (
                    <Button key={m.id} variant={selectedModuleForQuiz === m.id ? 'default' : 'outline'} onClick={()=>setSelectedModuleForQuiz(m.id)}>{m.titulo}</Button>
                  ))}
                </div>
                 <Button className="mt-4" onClick={createQuiz} disabled={!selectedModuleForQuiz || !quizTitle}>Crear Quiz</Button>
            </div>
        </CardContent>
      </Card>

    </div>
  );
}
