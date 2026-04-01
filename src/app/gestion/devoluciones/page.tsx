
"use client";

import { useDevoluciones } from '@/hooks/useDevoluciones';
import { actualizarEstadoDevolucion, Devolucion } from '@/services/devoluciones';
import { Card, CardHeader, CardContent, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

export default function DevolucionesPage() {
  const { devoluciones, setDevoluciones, cargando } = useDevoluciones();

  const getBadge = (estado: string) => {
    switch (estado) {
      case 'pendiente': return <Badge variant="secondary">Pendiente</Badge>;
      case 'aprobada': return <Badge className="bg-green-500 text-white hover:bg-green-600">Aprobada</Badge>;
      case 'rechazada': return <Badge variant="destructive">Rechazada</Badge>;
      case 'reembolsada': return <Badge className="bg-blue-500 text-white hover:bg-blue-600">Reembolsada</Badge>;
    }
  };

  const cambiarEstado = (id: number, nuevoEstado: Devolucion["estado"]) => {
    actualizarEstadoDevolucion(id, nuevoEstado);
    setDevoluciones(prev => prev.map(d => d.id === id ? { ...d, estado: nuevoEstado } : d));
  };

  if (cargando) return <p className="p-4 text-center">Cargando devoluciones...</p>;

  return (
    <div className="flex-1 p-4 md:p-8 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Gestión de Devoluciones</CardTitle>
          <CardDescription>Supervisa devoluciones, aprueba o rechaza y procesa reembolsos.</CardDescription>
        </CardHeader>
        <CardContent>
          {devoluciones.map(d => (
            <div key={d.id} className="flex justify-between items-center p-2 mb-2 border rounded">
              <div>
                <strong>#{d.id}</strong> Pedido: {d.pedidoId} - {d.producto} ({d.motivo})
              </div>
              <div className="flex gap-2 items-center">
                {getBadge(d.estado)}
                {d.estado === 'pendiente' && (
                  <>
                    <Button size="sm" onClick={() => cambiarEstado(d.id, 'aprobada')}>Aprobar</Button>
                    <Button size="sm" variant="destructive" onClick={() => cambiarEstado(d.id, 'rechazada')}>Rechazar</Button>
                  </>
                )}
                {d.estado === 'aprobada' && (
                  <Button size="sm" onClick={() => cambiarEstado(d.id, 'reembolsada')}>Procesar Reembolso</Button>
                )}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
