
"use client";

import { useInventario } from '@/hooks/useInventario';
import { actualizarCantidadProducto } from '@/services/inventario';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Search } from 'lucide-react';

export default function InventarioPage() {
  const { productosFiltrados, productos, setProductos, filtro, setFiltro, cargando } = useInventario();

  const getEstadoBadge = (estado: string) => {
    switch (estado) {
      case 'disponible': return <Badge className="bg-green-500 text-white hover:bg-green-600">Disponible</Badge>;
      case 'agotado': return <Badge variant="destructive">Agotado</Badge>;
      case 'reservado': return <Badge className="bg-yellow-500 text-white hover:bg-yellow-600">Reservado</Badge>;
    }
  };

  const ajustarCantidad = (id: number, delta: number) => {
    const producto = productos.find(p => p.id === id);
    if (!producto) return;
    const nuevaCantidad = Math.max(0, producto.cantidad + delta);
    actualizarCantidadProducto(id, nuevaCantidad);
    setProductos(prev => prev.map(p => p.id === id ? { ...p, cantidad: nuevaCantidad, estado: nuevaCantidad > 0 ? 'disponible' : 'agotado' } : p));
  };

  if (cargando) return <p className="p-4 text-center text-muted-foreground">Cargando inventario...</p>;

  return (
    <div className="flex-1 p-4 md:p-8 space-y-6">
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle>Inventario</CardTitle>
              <CardDescription>Supervisa y gestiona la disponibilidad de productos en almacenes.</CardDescription>
            </div>
            <div className="relative">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar por nombre o SKU..."
                value={filtro}
                onChange={e => setFiltro(e.target.value)}
                className="w-64 pl-8"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow className="bg-gradient-to-r from-primary to-chart-1 text-white">
                <TableHead className="text-white rounded-tl-lg">ID</TableHead>
                <TableHead className="text-white">Nombre</TableHead>
                <TableHead className="text-white">SKU</TableHead>
                <TableHead className="text-white">Cantidad</TableHead>
                <TableHead className="text-white">Estado</TableHead>
                <TableHead className="text-white rounded-tr-lg">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {productosFiltrados.map(p => (
                <TableRow key={p.id}>
                  <TableCell>{p.id}</TableCell>
                  <TableCell className="font-medium">{p.nombre}</TableCell>
                  <TableCell>{p.sku}</TableCell>
                  <TableCell>{p.cantidad}</TableCell>
                  <TableCell>{getEstadoBadge(p.estado)}</TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button size="sm" onClick={() => ajustarCantidad(p.id, +1)}>+1</Button>
                      <Button size="sm" variant="destructive" onClick={() => ajustarCantidad(p.id, -1)}>-1</Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
