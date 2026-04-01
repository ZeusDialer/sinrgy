
"use client";

import React from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import type { CTA } from "@/ai/schemas/page-schemas";
import { ImageGenerator } from "./ImageGenerator";

interface FieldEditorProps {
  sectionId: string;
  fieldKey: string;
  value: any;
  onChange: (sectionId: string, fieldKey: string, newValue: any) => void;
}

export const FieldEditor = ({ sectionId, fieldKey, value, onChange }: FieldEditorProps) => {
  const labelText = fieldKey.replace(/([A-Z])/g, ' $1').replace(/^./, (str) => str.toUpperCase());
  
  if (fieldKey === 'imagePrompt') {
      return (
          <ImageGenerator 
              prompt={value} 
              onPromptChange={(newPrompt) => onChange(sectionId, fieldKey, newPrompt)}
              onImageGenerated={(url) => onChange(sectionId, 'imageUrl', url)}
            />
      )
  }

  if (fieldKey === 'imageUrl') {
      return null; // Don't render the imageUrl field directly, it's handled by ImageGenerator
  }

  if (typeof value === 'string') {
    const isTextArea = value.length > 80 || fieldKey === 'content';
    return (
      <div>
        <Label>{labelText}</Label>
         {isTextArea ? (
            <Textarea value={value} onChange={(e) => onChange(sectionId, fieldKey, e.target.value)} className="w-full mt-1" />
         ) : (
            <Input type="text" value={value} onChange={(e) => onChange(sectionId, fieldKey, e.target.value)} className="w-full mt-1" />
         )}
      </div>
    );
  }

  if (fieldKey === 'cta' && typeof value === 'object' && value !== null) {
      const ctaValue = value as CTA;
      return (
          <div className="p-3 border rounded-md bg-background">
              <h5 className="text-sm font-semibold mb-2">Call to Action</h5>
              <div className="space-y-2">
                  <div>
                      <Label className="text-xs">Texto del Botón</Label>
                      <Input value={ctaValue.text || ''} onChange={e => onChange(sectionId, fieldKey, {...value, text: e.target.value})} />
                  </div>
                   <div>
                      <Label className="text-xs">Enlace (URL)</Label>
                      <Input value={ctaValue.link || ''} onChange={e => onChange(sectionId, fieldKey, {...value, link: e.target.value})} />
                  </div>
              </div>
          </div>
      )
  }

  return null;
};
