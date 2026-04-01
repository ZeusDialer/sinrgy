
"use client";

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { getPedidos, Pedido } from '@/services/pedidos';
import { getInventario, Producto } from '@/services/inventario';
import { getEnvios, Envio } from '@/services/envios';
import { getDevoluciones, Devolucion } from '@/services/devoluciones';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { detectarAlertas } from '@/lib/alertas';
import { AlertTriangle, Bot } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { createFollowUpTask } from '@/ai/flows/tasks-flow';
import { useToast } from '@/hooks/use-toast';


export default function DashboardLogistico() {
  const { toast } = useToast();
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [inventario, setInventario] = useState<Producto[]>([]);
  const [envios, setEnvios] = useState<Envio[]>([]);
  const [devoluciones, setDevoluciones] = useState<Devolucion[]>([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    Promise.all([
      getPedidos(),
      getInventario(),
      getEnvios(),
      getDevoluciones()
    ]).then(([peds, inv, envs, devs]) => {
      setPedidos(peds);
      setInventario(inv);
      setEnvios(envs);
      setDevoluciones(devs);
      setCargando(false);
    });
  }, []);
  
  const handleCreateTasksFromAlerts = async (items: any[], type: 'pedido' | 'stock' | 'envio' | 'devolucion') => {
      toast({ title: 'Creando tareas...', description: `Generando ${items.length} tareas automáticas.`});
      
      const promises = items.map(item => {
          let description = '';
          let leadId = '';
          switch (type) {
              case 'pedido':
                  description = `Revisar pedido atrasado #${item.id} para cliente ${item.cliente}.`;
                  leadId = `PED-${item.id}`;
                  break;
              case 'stock':
                  description = `Revisar stock crítico del producto ${item.nombre} (SKU: ${item.sku}). Cantidad restante: ${item.cantidad}.`;
                  leadId = `PROD-${item.id}`;
                  break;
              case 'envio':
                  description = `Seguimiento del envío #${item.id} (Pedido #${item.pedidoId}) con ${item.transportista}, posible retraso.`;
                  leadId = `ENV-${item.id}`;
                  break;
              case 'devolucion':
                  description = `Procesar devolución pendiente #${item.id} para el producto ${item.producto}.`;
                  leadId = `DEV-${item.id}`;
                  break;
          }

          return createFollowUpTask({
              leadId: leadId,
              customerName: type === 'pedido' ? item.cliente : `Alerta de ${type}`,
              dueDate: new Date().toISOString(),
              assignedTo: "Equipo de Logística",
              description: description
          });
      });

      try {
          await Promise.all(promises);
          toast({ title: 'Éxito', description: `${items.length} tareas han sido creadas y asignadas.` });
      } catch (error) {
          toast({ variant: 'destructive', title: 'Error', description: 'No se pudieron crear las tareas.' });
      }
  };


  if (cargando) return <p className="p-4">Cargando Dashboard Logístico...</p>;

  // Datos para gráficos y alertas
  const alertas = detectarAlertas({ pedidos, inventario, envios, devoluciones, diasLimite: 3 });
  const pedidosPorEstado = Object.entries(
    pedidos.reduce((acc: Record<string, number>, p) => { acc[p.estado] = (acc[p.estado] || 0) + 1; return acc; }, {})
  ).map(([estado, value]) => ({ estado, value }));

  const devolucionesPorEstado = Object.entries(
    devoluciones.reduce((acc: Record<string, number>, d) => { acc[d.estado] = (acc[d.estado] || 0) + 1; return acc; }, {})
  ).map(([estado, value]) => ({ estado, value }));

  const stockCritico = inventario.filter(p => p.cantidad <= 5).map(p => ({ name: p.nombre, cantidad: p.cantidad }));

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#A020F0'];

  return (
    <div className="flex-1 p-4 md:p-8 space-y-6">
       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {alertas.pedidosAtrasados.length > 0 && (
            <Card className="border-red-500">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                 <div className='flex items-center gap-2'>
                    <AlertTriangle className="text-red-500 h-5 w-5" />
                    <CardTitle className='text-base'>Pedidos Atrasados</CardTitle>
                 </div>
                 <Button size="sm" variant="outline" onClick={() => handleCreateTasksFromAlerts(alertas.pedidosAtrasados, 'pedido')}>
                    <Bot className="mr-2 h-4 w-4" /> Crear Tareas
                </Button>
              </CardHeader>
              <CardContent>
                {alertas.pedidosAtrasados.map(p => (
                  <p key={p.id} className="text-sm">Pedido #{p.id} - {p.cliente}</p>
                ))}
              </CardContent>
            </Card>
          )}

          {alertas.productosCriticos.length > 0 && (
            <Card className="border-yellow-500">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <div className='flex items-center gap-2'>
                    <AlertTriangle className="text-yellow-500 h-5 w-5" />
                    <CardTitle className='text-base'>Stock Crítico</CardTitle>
                </div>
                 <Button size="sm" variant="outline" onClick={() => handleCreateTasksFromAlerts(alertas.productosCriticos, 'stock')}>
                    <Bot className="mr-2 h-4 w-4" /> Crear Tareas
                </Button>
              </CardHeader>
              <CardContent>
                {alertas.productosCriticos.map(p => (
                  <p key={p.id} className="text-sm">{p.nombre}: {p.cantidad} uds.</p>
                ))}
              </CardContent>
            </Card>
          )}

          {alertas.enviosRetrasados.length > 0 && (
            <Card className="border-red-500">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <div className='flex items-center gap-2'>
                    <AlertTriangle className="text-red-500 h-5 w-5" />
                    <CardTitle className='text-base'>Envíos Retrasados</CardTitle>
                </div>
                 <Button size="sm" variant="outline" onClick={() => handleCreateTasksFromAlerts(alertas.enviosRetrasados, 'envio')}>
                    <Bot className="mr-2 h-4 w-4" /> Crear Tareas
                </Button>
              </CardHeader>
              <CardContent>
                {alertas.enviosRetrasados.map(e => (
                  <p key={e.id} className="text-sm">Envío #{e.id} ({e.transportista})</p>
                ))}
              </CardContent>
            </Card>
          )}

          {alertas.devolucionesPendientes.length > 0 && (
            <Card className="border-yellow-500">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <div className='flex items-center gap-2'>
                    <AlertTriangle className="text-yellow-500 h-5 w-5" />
                    <CardTitle className='text-base'>Devoluciones Pendientes</CardTitle>
                </div>
                 <Button size="sm" variant="outline" onClick={() => handleCreateTasksFromAlerts(alertas.devolucionesPendientes, 'devolucion')}>
                    <Bot className="mr-2 h-4 w-4" /> Crear Tareas
                </Button>
              </CardHeader>
              <CardContent>
                {alertas.devolucionesPendientes.map(d => (
                  <p key={d.id} className="text-sm">Devolución #{d.id} - Pedido #{d.pedidoId}</p>
                ))}
              </CardContent>
            </Card>
          )}
        </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Pedidos por Estado</CardTitle>
              <CardDescription>Visualización de pedidos activos</CardDescription>
            </CardHeader>
            <CardContent className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pedidosPorEstado} dataKey="value" nameKey="estado" outerRadius={80} label>
                    {pedidosPorEstado.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Devoluciones por Estado</CardTitle>
              <CardDescription>Resumen de devoluciones activas</CardDescription>
            </CardHeader>
            <CardContent className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={devolucionesPorEstado} dataKey="value" nameKey="estado" outerRadius={80} label>
                    {devolucionesPorEstado.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
      </div>

       <Card>
        <CardHeader>
          <CardTitle>Stock Crítico</CardTitle>
          <CardDescription>Productos con 5 unidades o menos</CardDescription>
        </CardHeader>
        <CardContent className="h-64">
          {stockCritico.length === 0 ? <p>No hay productos con stock crítico</p> : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stockCritico}>
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="cantidad" fill="#FFBB28" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
