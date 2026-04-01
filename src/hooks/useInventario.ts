
import { useEffect, useState } from 'react';
import { getInventario, Producto } from '@/services/inventario';

export function useInventario() {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [filtro, setFiltro] = useState('');
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    getInventario().then(data => {
      setProductos(data);
      setCargando(false);
    });
  }, []);

  const productosFiltrados = productos.filter(p =>
    p.nombre.toLowerCase().includes(filtro.toLowerCase()) || 
    p.sku.toLowerCase().includes(filtro.toLowerCase())
  );

  return { productos, setProductos, productosFiltrados, filtro, setFiltro, cargando };
}
