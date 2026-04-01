"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { getPedidos, Pedido } from '@/services/pedidos';

interface PedidosContextType {
  pedidos: Pedido[];
  setPedidos: React.Dispatch<React.SetStateAction<Pedido[]>>;
  pedidosFiltrados: Pedido[];
  filtro: string;
  setFiltro: React.Dispatch<React.SetStateAction<string>>;
  cargando: boolean;
}

const PedidosContext = createContext<PedidosContextType | undefined>(undefined);

export function PedidosProvider({ children }: { children: ReactNode }) {
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [filtro, setFiltro] = useState('');
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    getPedidos().then(data => {
      setPedidos(data);
      setCargando(false);
    });
  }, []);

  const pedidosFiltrados = pedidos.filter(p =>
    p.cliente.toLowerCase().includes(filtro.toLowerCase())
  );
  
  const value = { pedidos, setPedidos, pedidosFiltrados, filtro, setFiltro, cargando };

  return (
    <PedidosContext.Provider value={value}>
      {children}
    </PedidosContext.Provider>
  );
}

export function usePedidos() {
  const context = useContext(PedidosContext);
  if (context === undefined) {
    throw new Error('usePedidos must be used within a PedidosProvider');
  }
  return context;
}
