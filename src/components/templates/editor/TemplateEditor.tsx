
"use client";

import React, { useState, useEffect, useMemo } from "react";
import { DndContext } from "@dnd-kit/core";
import { Button } from "@/components/ui/button";
import { Loader2, Save } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import ColorPicker from "./ColorPicker";
import LogoUploader from "./LogoUploader";
import { ScrollArea } from "@/components/ui/scroll-area";

// Importar todos los grupos explícitamente
import * as Group1 from "@/components/templates/groups/group1";
import * as Group2 from "@/components/templates/groups/group2";
import * as Group3 from "@/components/templates/groups/group3";
import * as Group4 from "@/components/templates/groups/group4";
import * as Group5 from "@/components/templates/groups/group5";
import * as Group6 from "@/components/templates/groups/group6";
import * as Group7 from "@/components/templates/groups/group7";
import * as Group8 from "@/components/templates/groups/group8";
import * as Group9 from "@/components/templates/groups/group9";
import * as Group10 from "@/components/templates/groups/group10";
import * as Group11 from "@/components/templates/groups/group11";
import * as Group12 from "@/components/templates/groups/group12";
import * as Group13 from "@/components/templates/groups/group13";
import * as Group14 from "@/components/templates/groups/group14";
import * as Group15 from "@/components/templates/groups/group15";

const allGroups: Record<string, any> = {
  Group1, Group2, Group3, Group4, Group5,
  Group6, Group7, Group8, Group9, Group10,
  Group11, Group12, Group13, Group14, Group15
};

interface TemplateEditorProps {
  templateId: string;
}

export default function TemplateEditor({ templateId }: TemplateEditorProps) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [templateConfig, setTemplateConfig] = useState({
    colors: { primary: "#1d4ed8", secondary: "#f59e0b", background: "#ffffff", text: "#111827" },
    positions: {
      header: { x: 0, y: 0 },
      companyInfo: { x: 0, y: 80 },
      clientInfo: { x: 0, y: 160 },
      itemsTable: { x: 0, y: 240 },
      footer: { x: 0, y: 700 },
      logo: { x: 0, y: 0 },
    },
    visible: { logo: true, footer: true, total: true },
    logoUrl: "/placeholder-logo.png",
    content: "<p>Contenido editable de la plantilla...</p>",
  });

  const TemplateComponent = useMemo(() => {
    if (!templateId) return null;
    const [groupName, templateName] = templateId.split(".");
    const groupModule = allGroups[groupName];

    if (!groupModule) return null;

    const foundKey = Object.keys(groupModule).find(
      key => key.toLowerCase().replace(/[^a-z0-9]/g, "") === templateName.toLowerCase()
    );

    return foundKey ? groupModule[foundKey] : null;
  }, [templateId]);

  useEffect(() => {
    setLoading(true);
    setTimeout(() => setLoading(false), 500);
  }, [templateId]);

  const handleDragEnd = (event: any) => {
    const { active, delta } = event;
    setTemplateConfig(prev => {
      const newPositions = { ...prev.positions };
      const currentPosition = newPositions[active.id as keyof typeof newPositions];
      newPositions[active.id as keyof typeof newPositions] = {
        x: currentPosition.x + delta.x,
        y: currentPosition.y + delta.y,
      };
      return { ...prev, positions: newPositions };
    });
  };

  const handleSave = () => {
    setSaving(true);
    console.log("Guardando configuración...", templateConfig);
    setTimeout(() => {
      toast({
        title: "Plantilla Guardada",
        description: "La configuración de la plantilla se ha guardado correctamente.",
      });
      setSaving(false);
    }, 1500);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!TemplateComponent) {
    return (
      <div className="p-8 text-center text-red-500">
        Error: No se pudo encontrar el componente de la plantilla para "{templateId}".
      </div>
    );
  }

  return (
    <div className="flex h-full w-full bg-muted">
      {/* Panel de Controles */}
      <aside className="w-80 border-r bg-background p-4 flex flex-col">
        <h2 className="text-xl font-bold mb-4">Editor de Plantilla</h2>
        <ScrollArea className="flex-1">
          <div className="space-y-4">
            <div>
              <h3 className="font-semibold mb-2">Colores</h3>
              <ColorPicker label="Primario" value={templateConfig.colors.primary} onChange={(val: string) => setTemplateConfig(c => ({...c, colors: {...c.colors, primary: val}}))} />
              <ColorPicker label="Secundario (Gradiente)" value={templateConfig.colors.secondary} onChange={(val: string) => setTemplateConfig(c => ({...c, colors: {...c.colors, secondary: val}}))} />
              <ColorPicker label="Fondo" value={templateConfig.colors.background} onChange={(val: string) => setTemplateConfig(c => ({...c, colors: {...c.colors, background: val}}))} />
              <ColorPicker label="Texto" value={templateConfig.colors.text} onChange={(val: string) => setTemplateConfig(c => ({...c, colors: {...c.colors, text: val}}))} />
            </div>
            <div>
              <h3 className="font-semibold mt-4 mb-2">Logotipo</h3>
              <LogoUploader onUpload={(url) => setTemplateConfig(c => ({...c, logoUrl: url}))} currentLogo={templateConfig.logoUrl} />
            </div>
          </div>
        </ScrollArea>
        <div className="pt-4 border-t">
          <Button onClick={handleSave} className="w-full" disabled={saving}>
            {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin"/>}
            Guardar Plantilla
          </Button>
        </div>
      </aside>

      {/* Lienzo de Edición */}
      <main className="flex-1 p-8 overflow-auto">
        <DndContext onDragEnd={handleDragEnd}>
          <div className="relative w-full h-full bg-white shadow-lg mx-auto">
            <TemplateComponent 
              templateConfig={templateConfig} 
              document={{id: 'PREVIEW-001', date: new Date().toLocaleDateString(), items: [{description: 'Concepto 1', qty: 2, price: 50, total: 100}], total: 100}} 
              company={{name: 'Tu Empresa', logo: templateConfig.logoUrl, colorPrimary: templateConfig.colors.primary, colorSecondary: templateConfig.colors.secondary}}
              client={{name: 'Cliente Ejemplo'}}
            />
          </div>
        </DndContext>
      </main>
    </div>
  );
}
