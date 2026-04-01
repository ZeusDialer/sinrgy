
import { useEffect, useState } from 'react';
import { getEnvios, Envio } from '@/services/envios';

export function useEnvios() {
  const [envios, setEnvios] = useState<Envio[]>([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    getEnvios().then(data => {
      setEnvios(data);
      setCargando(false);
    });
  }, []);

  return { envios, setEnvios, cargando };
}
