

"use client";
import React from "react";
import { useDraggable } from "@dnd-kit/core";

export default function DraggableElement({ id, children, style: userStyle }: { id: string, children: React.ReactNode, style?: React.CSSProperties }) {
  const { attributes, listeners, setNodeRef, transform } = useDraggable({ id });
  const style = transform
    ? { 
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
        ...userStyle 
      }
    : userStyle;

  return (
    <div ref={setNodeRef} style={style} {...listeners} {...attributes}>
      {children}
    </div>
  );
}

