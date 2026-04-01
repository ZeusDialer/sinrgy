"use client";

import { useEffect, useState } from "react";
import type { DateRange } from "react-day-picker";
import type { CasoVicidial } from "./useBackofficeVicidial";

// Este hook simula la obtención de datos en tiempo real.
// En una aplicación real, se conectaría a un WebSocket o usaría polling.

const mockOrdersDatabase: CasoVicidial[] = [
    { id: "C001", leadId: "123", title: "Seguimiento pedido retrasado", customer: "Juan Pérez", status: "Abierto", assignedTo: "ana.lopez", campaign: "Energía", notes: ["Contacto inicial"], createdAt: "2025-08-01", date: "2025-08-01", priority: "Alta", commercialId: 'juan.perez', alert: true, amount: 200, incidents: 1 },
    { id: "C002", leadId: "124", title: "Cliente solicita devolución", customer: "Ana López", status: "En Progreso", assignedTo: "juan.perez", campaign: "Energía", notes: ["Verificar stock"], createdAt: "2025-08-03", date: "2025-08-03", priority: "Media", commercialId: 'ana.lopez', amount: 150, incidents: 0 },
    { id: "C003", leadId: "125", title: "Actualizar dirección envío", customer: "Carlos García", status: "Resuelto", assignedTo: "lucia.martinez", campaign: "Telefonía", notes: ["Correo actualizado"], createdAt: "2025-08-05", date: "2025-08-05", priority: "Baja", commercialId: 'carlos.garcia', amount: 300, incidents: 0 },
     { id: "C004", leadId: "126", title: "Consulta sobre factura", customer: "Lucía Martínez", status: "Abierto", assignedTo: "ana.lopez", campaign: "Telefonía", notes: [], createdAt: "2025-08-06", date: "2025-08-06", priority: "Baja", commercialId: 'lucia.martinez', amount: 50, incidents: 0 },
    { id: "C005", leadId: "127", title: "Paquete no recibido", customer: "Miguel Torres", status: "En Progreso", assignedTo: "juan.perez", campaign: "Energía", notes: ["Contactar con transportista"], createdAt: "2025-08-07", date: "2025-08-07", priority: "Alta", commercialId: 'miguel.torres', amount: 450, incidents: 1 },
];


export function useLiveOrders() {
  const [orders, setOrders] = useState<CasoVicidial[]>([]);

  useEffect(() => {
    // Simulate fetching initial data
    setOrders(mockOrdersDatabase);

    // Simulate WebSocket connection for real-time updates
    const interval = setInterval(() => {
      const newOrder: CasoVicidial = { 
          id: `C${Date.now()}`,
          leadId: `${Date.now()}`,
          title: "Nueva consulta de cliente",
          customer: `Cliente ${Math.floor(Math.random() * 1000)}`,
          status: 'Abierto', 
          commercialId: 'ana.lopez', 
          campaign: "Energía",
          date: new Date().toISOString(), 
          createdAt: new Date().toISOString(),
          incidents: 0, 
          amount: Math.floor(Math.random() * 500) + 50, 
      };
      
      // Descomentar para simular nuevos casos en tiempo real
      // setOrders(prev => [newOrder, ...prev]);

    }, 15000); // Add a new order every 15 seconds

    return () => clearInterval(interval);
  }, []);

  return { orders, setOrders };
}
