
import { useEffect, useState } from 'react';
import { getDevoluciones, Devolucion } from '@/services/devoluciones';

export function useDevoluciones() {
  const [devoluciones, setDevoluciones] = useState<Devolucion[]>([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    getDevoluciones().then(data => {
      setDevoluciones(data);
      setCargando(false);
    });
  }, []);

  return { devoluciones, setDevoluciones, cargando };
}
