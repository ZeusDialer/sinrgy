
export type EstadoDevolucion = 'pendiente' | 'aprobada' | 'rechazada' | 'reembolsada';

export interface Devolucion {
  id: number;
  pedidoId: number;
  producto: string;
  motivo: string;
  estado: EstadoDevolucion;
}

let devolucionesMock: Devolucion[] = [
  { id: 1, pedidoId: 1, producto: 'Producto A', motivo: 'Defectuoso', estado: 'pendiente' },
  { id: 2, pedidoId: 3, producto: 'Producto C', motivo: 'Error de envío', estado: 'aprobada' },
];

export async function getDevoluciones(): Promise<Devolucion[]> {
  return new Promise(resolve => setTimeout(() => resolve(devolucionesMock), 300));
}

export async function actualizarEstadoDevolucion(id: number, nuevoEstado: EstadoDevolucion): Promise<void> {
  devolucionesMock = devolucionesMock.map(d => d.id === id ? { ...d, estado: nuevoEstado } : d);
  console.log(`✅ Devolución ${id} actualizada a ${nuevoEstado}`);
}
