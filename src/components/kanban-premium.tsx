"use client";

import React, { useState, useEffect } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { DragDropContext, Droppable, Draggable, DropResult } from "react-beautiful-dnd";
import { Button } from "@/components/ui/button";
import { useLiveOrders } from "@/hooks/useLiveOrders";
import type { DateRange } from "react-day-picker";

const STATUSES = ["Pendiente", "En Proceso", "Enviado", "Entregado", "Devolución"];

export default function KanbanPremium() {
  const [dateRange, setDateRange] = useState<DateRange | undefined>({ from: new Date(2024, 0, 1), to: new Date() });
  const [selectedCommercials, setSelectedCommercials] = useState<string[]>([]);
  const { orders } = useLiveOrders({ dateRange, selectedCommercials });
  const [columns, setColumns] = useState<{ [key: string]: any[] }>({});

  useEffect(() => {
    const col: { [key: string]: any[] } = {};
    STATUSES.forEach(status => {
      col[status] = orders.filter(o => o.status === status);
    });
    setColumns(col);
  }, [orders]);

  const onDragEnd = (result: DropResult) => {
    const { source, destination, draggableId } = result;
    if (!destination) return;
    if (source.droppableId === destination.droppableId && source.index === destination.index) return;

    const sourceCol = Array.from(columns[source.droppableId]);
    const destCol = Array.from(columns[destination.droppableId]);
    const [moved] = sourceCol.splice(source.index, 1);
    moved.status = destination.droppableId;

    destCol.splice(destination.index, 0, moved);

    setColumns({
      ...columns,
      [source.droppableId]: sourceCol,
      [destination.droppableId]: destCol,
    });

    fetch(`/api/orders/${draggableId}/status`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: destination.droppableId }),
    }).catch(console.error);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Pipeline Backoffice - Pedidos</CardTitle>
      </CardHeader>
      <CardContent>
        <DragDropContext onDragEnd={onDragEnd}>
          <div className="flex gap-4 overflow-x-auto">
            {STATUSES.map(status => (
              <Droppable droppableId={status} key={status}>
                {(provided) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    className="min-w-[260px] bg-gray-50 dark:bg-gray-800 p-2 rounded-lg flex flex-col gap-2"
                  >
                    <h4 className="font-semibold mb-2 text-center">{status} ({columns[status]?.length || 0})</h4>
                    {columns[status]?.map((order, index) => (
                      <Draggable key={order.id} draggableId={order.id} index={index}>
                        {(provided, snapshot) => (
                          <div
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                            className={cn(
                              "p-3 bg-white dark:bg-gray-900 rounded-lg shadow cursor-grab",
                              snapshot.isDragging && "bg-blue-100 dark:bg-blue-900"
                            )}
                          >
                            <p className="text-sm font-medium">{order.commercialName} ({order.team})</p>
                            <p className="text-xs text-gray-500">Cliente: {order.customerName}</p>
                            <p className="text-xs text-gray-500">Fecha: {order.date}</p>
                            <p className="text-xs text-gray-500">Importe: €{order.amount}</p>
                            <p className="text-xs text-gray-500">Incidencias: {order.incidents}</p>
                            <p className="text-xs text-gray-500">Antigüedad: {order.customerAntiquity} meses</p>
                            <div className="flex justify-end mt-2">
                              <Button size="sm" variant="outline" onClick={() => alert(JSON.stringify(order, null, 2))}>
                                Detalles
                              </Button>
                            </div>
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            ))}
          </div>
        </DragDropContext>
      </CardContent>
    </Card>
  );
}
