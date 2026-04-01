"use client";

import { usePedidos } from '@/hooks/usePedidos';
import { EstadoPedido, Pedido, actualizarEstadoPedido } from '@/services/pedidos';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { DndProvider, useDrag, useDrop } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { Button } from '@/components/ui/button';
import { MoreHorizontal } from 'lucide-react';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from '@/components/ui/dropdown-menu';

const ItemTypes = {
  PEDIDO: 'pedido',
};

const estados: EstadoPedido[] = ["pendiente", "en_preparacion", "enviado", "entregado", "devuelto"];

const getBadge = (estado: EstadoPedido) => {
  switch (estado) {
    case "pendiente": return <Badge variant="secondary">Pendiente</Badge>;
    case "en_preparacion": return <Badge className="bg-yellow-500 text-white hover:bg-yellow-600">En preparación</Badge>;
    case "enviado": return <Badge className="bg-blue-500 text-white hover:bg-blue-600">Enviado</Badge>;
    case "entregado": return <Badge className="bg-green-600 text-white hover:bg-green-700">Entregado</Badge>;
    case "devuelto": return <Badge variant="destructive">Devuelto</Badge>;
  }
};

function PedidoCard({ pedido }: { pedido: Pedido }) {
  const [{ isDragging }, drag] = useDrag(() => ({
    type: ItemTypes.PEDIDO,
    item: { id: pedido.id },
    collect: (monitor) => ({
      isDragging: !!monitor.isDragging(),
    }),
  }));

  return (
    <Card ref={drag} className={`p-3 mb-2 cursor-grab active:cursor-grabbing bg-card shadow-sm ${isDragging ? 'opacity-50' : 'opacity-100'}`}>
      <div className="flex justify-between items-start">
        <div className="flex flex-col">
          <span className="font-bold">#{pedido.id}</span>
          <span className="text-sm text-muted-foreground">{pedido.cliente}</span>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-6 w-6">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => console.log("Ver detalles", pedido.id)}>Ver Detalles</DropdownMenuItem>
            <DropdownMenuItem onClick={() => actualizarEstadoPedido(pedido.id, "entregado")}>Marcar como Entregado</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <div className="flex justify-between items-end mt-2">
        <p className="text-sm font-semibold">{new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR" }).format(pedido.total)}</p>
        {getBadge(pedido.estado)}
      </div>
    </Card>
  );
}

function KanbanColumn({ estado, children }: { estado: EstadoPedido; children: React.ReactNode }) {
  const { setPedidos } = usePedidos();
  const [{ isOver }, drop] = useDrop(() => ({
    accept: ItemTypes.PEDIDO,
    drop: (item: { id: number }) => {
      actualizarEstadoPedido(item.id, estado);
      setPedidos(prev => prev.map(p => p.id === item.id ? { ...p, estado } : p));
    },
    collect: (monitor) => ({
      isOver: !!monitor.isOver(),
    }),
  }));

  return (
    <div ref={drop} className={`flex-1 min-w-[280px] bg-muted/50 rounded-lg ${isOver ? 'ring-2 ring-primary' : ''}`}>
      <CardHeader className="p-4">
        <CardTitle className="text-base text-center capitalize">{estado.replace("_", " ")}</CardTitle>
      </CardHeader>
      <CardContent className="p-2 min-h-[500px]">
        {children}
      </CardContent>
    </div>
  );
}

export default function PedidosKanbanView() {
  const { pedidos, cargando } = usePedidos();

  if (cargando) return <p className="text-muted-foreground text-center py-10">Cargando...</p>;

  return (
    <DndProvider backend={HTML5Backend}>
      <div className="flex gap-4 p-1 overflow-x-auto">
        {estados.map((estado) => (
          <KanbanColumn key={estado} estado={estado}>
            {pedidos
              .filter((p) => p.estado === estado)
              .map((p) => (
                <PedidoCard key={p.id} pedido={p} />
              ))}
          </KanbanColumn>
        ))}
      </div>
    </DndProvider>
  );
}
