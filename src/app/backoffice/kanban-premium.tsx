
"use client";

import React from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { CasoVicidial } from "@/hooks/useBackofficeVicidial";
import { Badge } from "@/components/ui/badge";
import { DndContext, DragEndEvent, useDroppable, useDraggable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { CSS } from "@dnd-kit/utilities";


interface KanbanPremiumProps {
  orders: CasoVicidial[];
  columns: { [key: string]: CasoVicidial[] };
  onDragEnd: (result: DragEndEvent) => void;
  onCardClick: (order: CasoVicidial) => void;
}

const STATUSES: CasoVicidial["status"][] = ["Abierto", "En Progreso", "Resuelto", "Cerrado"];


const DroppableColumn = ({ id, title, children }: { id: string, title: string, children: React.ReactNode }) => {
    const { setNodeRef } = useDroppable({ id });
    return (
        <div
            ref={setNodeRef}
            className="min-w-[280px] w-[280px] bg-muted/50 p-2 rounded-lg flex flex-col gap-2"
        >
            <h4 className="font-semibold mb-2 text-center">{title}</h4>
            <div className="flex flex-col gap-2 h-full">
                {children}
            </div>
        </div>
    );
};

const DraggableCard = ({ order, onClick }: { order: CasoVicidial, onClick: (order: CasoVicidial) => void }) => {
    const {
        attributes,
        listeners,
        setNodeRef,
        setActivatorNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({ id: order.id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
    };
    
    return (
        <div
            ref={setNodeRef}
            style={style}
            {...attributes}
            onClick={() => {
                if (!isDragging) onClick(order);
            }}
            className={cn(
                "p-3 bg-card rounded-lg shadow cursor-pointer space-y-2 hover:bg-accent transition-colors",
                order.priority === "Alta" && "border-l-4 border-destructive",
                order.priority === "Media" && "border-l-4 border-yellow-400",
                order.priority === "Baja" && "border-l-4 border-green-500",
            )}
        >
             <div className="flex justify-between items-center">
                <p className="text-sm font-semibold">{order.title}</p>
                <div
                    ref={setActivatorNodeRef}
                    {...listeners}
                    className="cursor-grab active:cursor-grabbing text-muted-foreground hover:text-foreground p-1"
                    onClick={(e) => e.stopPropagation()}
                >
                    ≡
                </div>
            </div>

            <p className="text-xs text-muted-foreground">Cliente: {order.customer}</p>
            <p className="text-xs text-muted-foreground">Comercial: {order.commercialId}</p>
            <div className="flex justify-between items-center pt-2">
                <Badge variant="outline">{order.campaign}</Badge>
                <Button variant="secondary" size="sm" onClick={(e) => { e.stopPropagation(); onClick(order); }}>
                    Ver Detalles
                </Button>
            </div>
        </div>
    );
};


export default function KanbanPremium({ orders, columns, onDragEnd, onCardClick }: KanbanPremiumProps) {
  
  return (
    <Card>
      <CardHeader>
        <CardTitle>Pipeline Backoffice - Casos</CardTitle>
      </CardHeader>
      <CardContent>
         <DndContext onDragEnd={onDragEnd}>
            <div className="flex gap-4 overflow-x-auto pb-4">
                {STATUSES.map(status => (
                     <DroppableColumn key={status} id={status} title={`${status} (${columns[status]?.length || 0})`}>
                         <SortableContext items={columns[status]?.map(o => o.id) || []} strategy={verticalListSortingStrategy}>
                            {columns[status]?.map((order) => (
                                <DraggableCard key={order.id} order={order} onClick={onCardClick} />
                            ))}
                        </SortableContext>
                     </DroppableColumn>
                ))}
            </div>
        </DndContext>
      </CardContent>
    </Card>
  );
}
