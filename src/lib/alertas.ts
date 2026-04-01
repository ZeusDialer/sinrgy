
import { Pedido } from '@/services/pedidos';
import { Producto } from '@/services/inventario';
import { Envio } from '@/services/envios';
import { Devolucion } from '@/services/devoluciones';

export function detectarAlertas({
  pedidos,
  inventario,
  envios,
  devoluciones,
  diasLimite = 3
}: {
  pedidos: Pedido[];
  inventario: Producto[];
  envios: Envio[];
  devoluciones: Devolucion[];
  diasLimite?: number;
}) {
  const hoy = new Date();

  // Pedidos atrasados
  const pedidosAtrasados = pedidos.filter(p => {
    if (p.estado === 'pendiente' || p.estado === 'en_preparacion') {
      const fecha = new Date(p.fecha);
      return (hoy.getTime() - fecha.getTime()) / (1000*60*60*24) > diasLimite;
    }
    return false;
  });

  // Stock crítico
  const productosCriticos = inventario.filter(p => p.cantidad <= 5);

  // Envíos retrasados
  const enviosRetrasados = envios.filter(e => {
    if (e.estado === 'en_transito') {
      const fecha = new Date(e.fechaEnvio);
      return (hoy.getTime() - fecha.getTime()) / (1000*60*60*24) > diasLimite;
    }
    return false;
  });

  // Devoluciones pendientes
  const devolucionesPendientes = devoluciones.filter(d => {
    if (d.estado === 'pendiente') {
      const fecha = new Date(d.fecha);
      return (hoy.getTime() - fecha.getTime()) / (1000*60*60*24) > diasLimite;
    }
    return false;
  });

  return { pedidosAtrasados, productosCriticos, enviosRetrasados, devolucionesPendientes };
}
