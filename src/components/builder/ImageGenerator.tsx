
"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2, Sparkles } from "lucide-react";
import { generateImage } from "@/ai/flows/image-generation-flow";
import { useToast } from "@/hooks/use-toast";
import { Label } from "../ui/label";
import { Textarea } from "../ui/textarea";

interface ImageGeneratorProps {
  prompt: string;
  onPromptChange: (newPrompt: string) => void;
  onImageGenerated: (url: string) => void;
}

export function ImageGenerator({ prompt, onPromptChange, onImageGenerated }: ImageGeneratorProps) {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleGenerate = async () => {
    if (!prompt) {
         toast({ variant: 'destructive', title: 'Error', description: 'Por favor, introduce una descripción para generar la imagen.' });
        return;
    }
    setLoading(true);
    try {
      const result = await generateImage({ prompt });
      onImageGenerated(result.url);
      toast({ title: 'Imagen Generada', description: 'La nueva imagen se ha aplicado a la sección.' });
    } catch (error) {
      console.error("Error generating image:", error);
      toast({ variant: 'destructive', title: 'Error de IA', description: 'No se pudo generar la imagen.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-2">
      <Label>Prompt para la Imagen</Label>
      <div className="flex gap-2 items-start">
        <Textarea
          value={prompt}
          onChange={(e) => onPromptChange(e.target.value)}
          placeholder="Ej: un equipo de marketing colaborando..."
          rows={3}
        />
        <Button onClick={handleGenerate} disabled={loading} size="icon" className="shrink-0">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
        </Button>
      </div>
    </div>
  );
}
