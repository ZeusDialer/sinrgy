
"use client";

import { useEnvios } from '@/hooks/useEnvios';
import { actualizarEstadoEnvio } from '@/services/envios';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

export default function EnviosPage() {
  const { envios, setEnvios, cargando } = useEnvios();

  const getBadge = (estado: string) => {
    switch (estado) {
      case 'pendiente': return <Badge variant="secondary">Pendiente</Badge>;
      case 'en_transito': return <Badge className="bg-blue-500 text-white hover:bg-blue-600">En tránsito</Badge>;
      case 'entregado': return <Badge className="bg-green-600 text-white hover:bg-green-700">Entregado</Badge>;
      case 'incidencia': return <Badge variant="destructive">Incidencia</Badge>;
    }
  };

  if (cargando) return <p className="p-4 text-center">Cargando envíos...</p>;

  return (
    <div className="flex-1 p-4 md:p-8 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Gestión de Envíos</CardTitle>
          <CardDescription>Supervisa el estado de los envíos y gestiona incidencias.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow className="bg-gradient-to-r from-primary to-chart-1 text-white">
                <TableHead className="text-white rounded-tl-lg">ID Envío</TableHead>
                <TableHead className="text-white">Pedido</TableHead>
                <TableHead className="text-white">Transportista</TableHead>
                <TableHead className="text-white">Fecha Envío</TableHead>
                <TableHead className="text-white">Estado</TableHead>
                <TableHead className="text-white rounded-tr-lg">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {envios.map(e => (
                <TableRow key={e.id}>
                  <TableCell>{e.id}</TableCell>
                  <TableCell>#{e.pedidoId}</TableCell>
                  <TableCell>{e.transportista}</TableCell>
                  <TableCell>{e.fechaEnvio}</TableCell>
                  <TableCell>{getBadge(e.estado)}</TableCell>
                  <TableCell>
                    {e.estado !== 'entregado' && (
                      <Button size="sm" onClick={() => {
                        actualizarEstadoEnvio(e.id, 'entregado');
                        setEnvios(prev => prev.map(ev => ev.id === e.id ? { ...ev, estado: 'entregado' } : ev));
                      }}>Marcar como Entregado</Button>
                    )}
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
