
export interface Producto {
  id: number;
  nombre: string;
  sku: string;
  cantidad: number;
  ubicacion: string;
  estado: 'disponible' | 'agotado' | 'reservado';
}

let inventarioMock: Producto[] = [
  { id: 1, nombre: 'Producto A', sku: 'A001', cantidad: 50, ubicacion: 'Almacén 1', estado: 'disponible' },
  { id: 2, nombre: 'Producto B', sku: 'B002', cantidad: 0, ubicacion: 'Almacén 2', estado: 'agotado' },
  { id: 3, nombre: 'Producto C', sku: 'C003', cantidad: 10, ubicacion: 'Almacén 1', estado: 'reservado' },
];

export async function getInventario(): Promise<Producto[]> {
  return new Promise(resolve => setTimeout(() => resolve(inventarioMock), 300));
}

export async function actualizarCantidadProducto(id: number, nuevaCantidad: number): Promise<void> {
  inventarioMock = inventarioMock.map(p => p.id === id ? { ...p, cantidad: nuevaCantidad, estado: nuevaCantidad > 0 ? 'disponible' : 'agotado' } : p);
  console.log(`✅ Producto ${id} actualizado. Nueva cantidad: ${nuevaCantidad}`);
}
