

import type { CartItem } from "@/app/ventas/page";

export type EstadoPedido = 'pendiente' | 'en_preparacion' | 'enviado' | 'entregado' | 'devuelto';

export interface Pedido {
  id: number;
  cliente: string;
  fecha: string; // Ideal: ISO string o timestamp
  estado: EstadoPedido;
  total: number;
}

let pedidosMock: Pedido[] = [
  { id: 1, cliente: 'Juan Pérez', fecha: '2025-09-01', estado: 'pendiente', total: 120.50 },
  { id: 2, cliente: 'María López', fecha: '2025-09-02', estado: 'en_preparacion', total: 75.00 },
  { id: 3, cliente: 'Carlos Ruiz', fecha: '2025-09-02', estado: 'enviado', total: 210.90 },
  { id: 4, cliente: 'Laura Martín', fecha: '2025-09-03', estado: 'entregado', total: 88.00 },
  { id: 5, cliente: 'Pedro Gómez', fecha: '2025-08-28', estado: 'devuelto', total: 45.30 },
];

export async function getPedidos(): Promise<Pedido[]> {
  // Simula una llamada async (fetch/axios en el futuro)
  return new Promise(resolve => {
    setTimeout(() => resolve(pedidosMock), 300);
  });
}

export async function actualizarEstadoPedido(id: number, nuevoEstado: EstadoPedido): Promise<void> {
  pedidosMock = pedidosMock.map(p => p.id === id ? { ...p, estado: nuevoEstado } : p);
  console.log(`✅ Pedido ${id} actualizado a ${nuevoEstado}`);
}

export async function crearPedido(items: CartItem[], cliente: { name: string, email: string, total: number }): Promise<Pedido> {
  const nuevoPedido: Pedido = {
    id: pedidosMock.length + 1,
    cliente: cliente.name,
    fecha: new Date().toISOString(),
    estado: 'pendiente',
    total: cliente.total,
  };
  pedidosMock.push(nuevoPedido);
  console.log('✅ Nuevo pedido creado:', nuevoPedido);
  return new Promise(resolve => setTimeout(() => resolve(nuevoPedido), 500));
}
