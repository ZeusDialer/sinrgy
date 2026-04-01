
"use client";

import React from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Card, CardContent } from "@/components/ui/card";
import { GripVertical, Trash2 } from "lucide-react";
import { FieldEditor } from "./FieldEditor";
import type { PageSection } from "@/ai/schemas/page-schemas";
import { Button } from "../ui/button";

interface DraggableSectionProps {
  section: PageSection;
  onFieldChange: (sectionId: string, fieldKey: string, newValue: any) => void;
  onRemove: (sectionId: string) => void;
}

export const DraggableSection = ({ section, onFieldChange, onRemove }: DraggableSectionProps) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: section.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.7 : 1,
    zIndex: isDragging ? 10 : 'auto',
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes}>
        <Card className="mb-3 bg-card shadow-sm">
            <CardContent className="p-4 flex gap-2 items-start">
                <div {...listeners} className="cursor-grab p-2 text-muted-foreground hover:bg-accent rounded-md">
                    <GripVertical />
                </div>
                <div className="flex-1 space-y-3">
                    <div className="flex justify-between items-center">
                       <h4 className="font-semibold capitalize text-primary">{section.type}</h4>
                        <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => onRemove(section.id)}>
                            <Trash2 className="h-4 w-4"/>
                        </Button>
                    </div>
                    {Object.entries(section).map(([key, value]) => {
                        if (key === 'id' || key === 'type' || key === 'fields') return null;
                        
                        if (value !== undefined && value !== null) {
                            return (
                                <FieldEditor
                                    key={key}
                                    sectionId={section.id}
                                    fieldKey={key}
                                    value={value}
                                    onChange={onFieldChange}
                                />
                            )
                        }
                        return null;
                    })}
                </div>
            </CardContent>
        </Card>
    </div>
  );
};
