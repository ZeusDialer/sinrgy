
"use client";

import React, { useState, useEffect, useCallback } from "react";
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, DragEndEvent } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Wand2, PlusCircle, Save } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { DraggableSection } from "./DraggableSection";
import { generateLandingPage } from "@/ai/flows/landing-page-flow";
import type { PageSection, LandingPageOutput } from "@/ai/schemas/page-schemas";
import LandingPagePreview from "./LandingPagePreview";
import { ScrollArea } from "../ui/scroll-area";
import { Label } from "../ui/label";

export default function PageBuilder({ page, onSave }: { page: any, onSave: (data: any) => void }) {
  const { toast } = useToast();
  const [sections, setSections] = useState<PageSection[]>(page.sections || []);
  const [prompt, setPrompt] = useState("Una landing page para vender servicios de consultoría de marketing digital. El foco debe estar en pequeños y medianos negocios que buscan crecer y necesitan una estrategia clara y efectiva. El diseño debe ser limpio, profesional y transmitir confianza. Necesito que la landing page tenga las siguientes secciones: Hero, servicios, sobre mí/nosotros, testimonios y contacto. Incluye un formulario de contacto funcional. La información de contacto debe incluir teléfono, email y dirección. Incluye un mapa de Google Maps con la dirección. Las imágenes deben ser profesionales y de alta calidad. Los textos deben ser persuasivos y enfocados en los beneficios que ofrece la consultoría. Incluye llamadas a la acción claras y concisas en cada sección. El diseño general debe inspirar confianza y profesionalismo. El logo de la empresa es genérico. Usar el nombre \"Consultoría Digital Éxito\".");
  const [loading, setLoading] = useState(false);
  const [pageMetadata, setPageMetadata] = useState<Omit<LandingPageOutput, 'sections' | 'id'>>({ title: 'Nueva Página', description: '', keywords: [] });

  const handleGeneratePage = useCallback(async () => {
    if (!prompt) {
        toast({ variant: 'destructive', title: 'Error', description: 'Por favor, introduce una descripción para la página.' });
        return;
    }
    setLoading(true);
    setSections([]); // Clear previous sections
    try {
        const result = await generateLandingPage({ prompt });
        if (result.sections) {
            setSections(result.sections);
            setPageMetadata({ title: result.title, description: result.description, keywords: result.keywords });
            toast({ title: 'Página Generada', description: 'La IA ha creado la estructura y contenido de tu página.' });
        }
    } catch (err) {
        console.error(err);
        toast({ variant: 'destructive', title: 'Error de IA', description: 'No se pudo generar la página.' });
    } finally {
        setLoading(false);
    }
  }, [prompt, toast]);
  
    useEffect(() => {
        // Generate on first load if no sections are present
        if(sections.length === 0) {
            handleGeneratePage();
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

  const handleFieldChange = useCallback((sectionId: string, fieldKey: string, newValue: any) => {
    setSections(prevSections => 
      prevSections.map(sec => 
        sec.id === sectionId ? { ...sec, [fieldKey]: newValue } : sec
      )
    );
  }, []);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      setSections((items) => {
        const oldIndex = items.findIndex((item) => item.id === active.id);
        const newIndex = items.findIndex((item) => item.id === over.id);
        return arrayMove(items, oldIndex, newIndex);
      });
    }
  }
  
  const addSection = (type: PageSection['type']) => {
    const newSection: PageSection = {
      id: crypto.randomUUID(),
      type: type,
      heading: 'Nuevo Encabezado',
      content: 'Contenido de ejemplo para la nueva sección. Haz clic para editar.',
    };
    if (type === 'cta') {
        newSection.cta = { type: 'button', text: 'Llamada a la Acción', link: '#' };
    }
    if (type === 'hero' || type === 'image' || type === 'features') {
        newSection.imageUrl = `https://picsum.photos/seed/${newSection.id}/800/500`;
    }
     if (type === 'form') {
        newSection.fields = [
            { id: crypto.randomUUID(), name: 'name', label: 'Nombre', type: 'text' },
            { id: crypto.randomUUID(), name: 'email', label: 'Email', type: 'email' },
            { id: crypto.randomUUID(), name: 'message', label: 'Mensaje', type: 'textarea' },
        ];
        newSection.cta = { type: 'button', text: 'Enviar', link: '#' };
    }
    setSections(prev => [...prev, newSection]);
  }
  
  const removeSection = (sectionId: string) => {
    setSections(prev => prev.filter(sec => sec.id !== sectionId));
  }

  return (
    <div className="flex flex-col md:flex-row w-full bg-muted/40">
        {/* ---- EDITOR PANEL (Left) ---- */}
        <div className="w-full md:max-w-md md:border-r bg-background flex flex-col">
            <div className="p-4 border-b space-y-3">
                <h2 className="text-xl font-bold">Editor de Contenido</h2>
                <div>
                    <Label htmlFor="prompt-input">Describe la página que quieres crear</Label>
                    <Textarea 
                        id="prompt-input"
                        placeholder="Ej: Una landing page para un nuevo SaaS de analítica..."
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        rows={4}
                    />
                </div>
                <Button onClick={handleGeneratePage} disabled={loading} className="w-full">
                    {loading ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <Wand2 className="mr-2 h-5 w-5"/>}
                    {loading ? 'Generando...' : 'Generar con IA'}
                </Button>
            </div>

            <ScrollArea className="flex-1">
                <div className="p-4 space-y-4">
                    <h3 className="text-lg font-semibold">Secciones de la Página</h3>
                    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                        <SortableContext items={sections.map(s => s.id)} strategy={verticalListSortingStrategy}>
                            {sections.map((section) => (
                                <DraggableSection key={section.id} section={section} onFieldChange={handleFieldChange} onRemove={removeSection} />
                            ))}
                        </SortableContext>
                    </DndContext>
                    <div className="flex flex-wrap gap-2 pt-4 border-t">
                        <span className="text-sm font-medium mr-2">Añadir Sección:</span>
                        {(['hero', 'features', 'form', 'cta', 'text', 'image'] as const).map((t) => (
                            <Button key={t} onClick={() => addSection(t)} variant="outline" size="sm" className="h-auto py-1 px-2">
                               <PlusCircle className="mr-2 h-4 w-4"/> {t}
                            </Button>
                        ))}
                    </div>
                </div>
            </ScrollArea>
             <div className="p-4 border-t">
                <Button onClick={() => onSave({ sections, ...pageMetadata })} size="lg" className="w-full">
                    <Save className="mr-2 h-4 w-4" />
                    Guardar Página
                </Button>
            </div>
        </div>
        
        {/* ---- PREVIEW PANEL (Right) ---- */}
        <div className="flex-1 bg-gray-100 dark:bg-gray-800">
             <div className="p-4 md:p-8">
                 <LandingPagePreview sections={sections} title={pageMetadata.title} />
            </div>
        </div>
    </div>
  );
};
