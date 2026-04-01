
export type EstadoEnvio = 'pendiente' | 'en_transito' | 'entregado' | 'incidencia';

export interface Envio {
  id: number;
  pedidoId: number;
  transportista: string;
  fechaEnvio: string;
  estado: EstadoEnvio;
}

let enviosMock: Envio[] = [
  { id: 1, pedidoId: 2, transportista: 'DHL', fechaEnvio: '2025-09-02', estado: 'en_transito' },
  { id: 2, pedidoId: 3, transportista: 'Seur', fechaEnvio: '2025-09-03', estado: 'pendiente' },
];

export async function getEnvios(): Promise<Envio[]> {
  return new Promise(resolve => setTimeout(() => resolve(enviosMock), 300));
}

export async function actualizarEstadoEnvio(id: number, nuevoEstado: EstadoEnvio): Promise<void> {
  enviosMock = enviosMock.map(e => e.id === id ? { ...e, estado: nuevoEstado } : e);
  console.log(`✅ Envío ${id} actualizado a ${nuevoEstado}`);
}
