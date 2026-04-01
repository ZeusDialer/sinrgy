"use client";

import { usePedidos } from '@/hooks/usePedidos';
import { actualizarEstadoPedido } from '@/services/pedidos';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Search, MoreHorizontal } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';

export default function PedidosTableView() {
  const { pedidosFiltrados, filtro, setFiltro, cargando } = usePedidos();

  const getEstadoBadge = (estado: string) => {
    switch (estado) {
      case 'pendiente': return <Badge variant="secondary">Pendiente</Badge>;
      case 'en_preparacion': return <Badge className="bg-yellow-500 text-white hover:bg-yellow-600">En preparación</Badge>;
      case 'enviado': return <Badge className="bg-blue-500 text-white hover:bg-blue-600">Enviado</Badge>;
      case 'entregado': return <Badge className="bg-green-600 text-white hover:bg-green-700">Entregado</Badge>;
      case 'devuelto': return <Badge variant="destructive">Devuelto</Badge>;
      default: return <Badge>{estado}</Badge>;
    }
  };

  if (cargando) return <p className="p-4 text-center text-muted-foreground">Cargando pedidos...</p>;

  return (
      <div>
            <div className="flex justify-end mb-4">
                <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                    placeholder="Buscar por cliente..."
                    value={filtro}
                    onChange={(e) => setFiltro(e.target.value)}
                    className="w-64 pl-8"
                />
                </div>
            </div>
            <Table>
            <TableHeader>
                <TableRow className="bg-gradient-to-r from-primary to-chart-1 text-white">
                <TableHead className="text-white rounded-tl-lg">ID Pedido</TableHead>
                <TableHead className="text-white">Cliente</TableHead>
                <TableHead className="text-white">Fecha</TableHead>
                <TableHead className="text-white">Estado</TableHead>
                <TableHead className="text-right text-white">Total</TableHead>
                <TableHead className="text-center text-white rounded-tr-lg">Acciones</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {pedidosFiltrados.map(p => (
                <TableRow key={p.id}>
                    <TableCell className="font-medium">#{p.id}</TableCell>
                    <TableCell>{p.cliente}</TableCell>
                    <TableCell>{new Intl.DateTimeFormat("es-ES").format(new Date(p.fecha))}</TableCell>
                    <TableCell>{getEstadoBadge(p.estado)}</TableCell>
                    <TableCell className="text-right">{new Intl.NumberFormat("es-ES", { style: 'currency', currency: 'EUR' }).format(p.total)}</TableCell>
                    <TableCell className="text-center">
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                            <MoreHorizontal className="h-4 w-4" />
                        </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => console.log("🔎 Ver detalles", p.id)}>Ver Detalles</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => console.log("📦 Crear envío", p.id)}>Crear Envío</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => actualizarEstadoPedido(p.id, "entregado")}>Marcar como Entregado</DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive" onClick={() => console.log("⚠️ Incidencia", p.id)}>Registrar Incidencia</DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                    </TableCell>
                </TableRow>
                ))}
            </TableBody>
            </Table>
      </div>
  );
}
