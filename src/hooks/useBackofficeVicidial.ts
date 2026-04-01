
"use client";

import { useState, useEffect, useMemo } from "react";
import type { DateRange } from "react-day-picker";
import { useAuth } from "@/context/auth-context";

export type CasoVicidial = {
  id: string;
  leadId: string;
  title: string;
  customer: string;
  status: "Abierto" | "En Progreso" | "Resuelto" | "Cerrado";
  priority?: "Alta" | "Media" | "Baja";
  assignedTo?: string;
  commercialId?: string;
  campaign?: string;
  notes?: string[];
  createdAt: string;
  date: string; // To match the filter requirement
  alert?: boolean; // For special attention
  amount?: number;
  incidents?: number;
};

// Mock data to simulate API responses
const initialCases: CasoVicidial[] = [
    { id: "C001", leadId: "123", title: "Seguimiento pedido retrasado", customer: "Juan Pérez", status: "Abierto", assignedTo: "ana.lopez", campaign: "Energía", notes: ["Contacto inicial"], createdAt: "2025-08-01", date: "2025-08-01", priority: "Alta", commercialId: 'juan.perez', alert: true, amount: 200, incidents: 1 },
    { id: "C002", leadId: "124", title: "Cliente solicita devolución", customer: "Ana López", status: "En Progreso", assignedTo: "juan.perez", campaign: "Energía", notes: ["Verificar stock"], createdAt: "2025-08-03", date: "2025-08-03", priority: "Media", commercialId: 'ana.lopez', amount: 150, incidents: 0 },
    { id: "C003", leadId: "125", title: "Actualizar dirección envío", customer: "Carlos García", status: "Resuelto", assignedTo: "lucia.martinez", campaign: "Telefonía", notes: ["Correo actualizado"], createdAt: "2025-08-05", date: "2025-08-05", priority: "Baja", commercialId: 'carlos.garcia', amount: 300, incidents: 0 },
];

const mockCommercials = [
    { value: "juan.perez", label: "Juan Pérez", team: "Energía" },
    { value: "ana.lopez", label: "Ana López", team: "Energía" },
    { value: "carlos.garcia", label: "Carlos García", team: "Telefonía" },
    { value: "lucia.martinez", label: "Lucía Martínez", team: "Telefonía" },
];

const mockCampaigns = [
    { id: "camp-1", name: "Energía", showFinancials: true },
    { id: "camp-2", name: "Telefonía", showFinancials: false },
];


export const useBackofficeVicidial = () => {
  const { currentRole, user } = useAuth();
  const [cases, setCases] = useState<CasoVicidial[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchCases = useMemo(() => async () => {
    setLoading(true);
    // In a real app, this would fetch from /api/vicidial/casos
    await new Promise(resolve => setTimeout(resolve, 500)); // Simulate network delay
    
    let filteredCases = initialCases;
    if (currentRole.includes("Comercial")) {
      filteredCases = initialCases.filter(c => c.commercialId === user?.username);
    } else if (currentRole === "Coordinador") {
      // Assuming a coordinator's team is hardcoded for this prototype
      const coordinatorTeam = "Energía";
      const teamCommercials = mockCommercials.filter(comm => comm.team === coordinatorTeam).map(c => c.value);
      filteredCases = initialCases.filter(c => c.commercialId && teamCommercials.includes(c.commercialId));
    }
    // Master and Backoffice see all cases by default

    setCases(filteredCases);
    setLoading(false);
  }, [currentRole, user]);

  const createCase = async (newCase: Omit<CasoVicidial, "id" | "createdAt" | "date">) => {
    const created: CasoVicidial = { ...newCase, id: `C${Date.now()}`, createdAt: new Date().toISOString(), date: new Date().toISOString() };
    setCases(prev => [...prev, created]);
    return created;
  };

  const updateCase = async (id: string, updates: Partial<Omit<CasoVicidial, "id">>) => {
    let updatedCase: CasoVicidial | null = null;
    setCases(prev => prev.map(c => {
        if (c.id === id) {
            updatedCase = { ...c, ...updates };
            return updatedCase;
        }
        return c;
    }));
    return updatedCase;
  };

  const deleteCase = async (id: string) => {
    setCases(prev => prev.filter(c => c.id !== id));
  };
  
  const getKPIs = (filters: { cases: CasoVicidial[], dateRange?: DateRange, commercial?: string | null }) => {
      const filteredCases = filters.cases.filter(c => {
          const inDateRange = (!filters.dateRange?.from || !filters.dateRange?.to) || 
              (new Date(c.date) >= filters.dateRange.from && new Date(c.date) <= filters.dateRange.to);
          const matchCommercial = !filters.commercial || c.commercialId === filters.commercial;
          return inDateRange && matchCommercial;
      });

      const showFinancials = filteredCases.some(c => {
          const campaignConfig = mockCampaigns.find(camp => camp.name === c.campaign);
          return campaignConfig?.showFinancials;
      });

      const profit = filteredCases.reduce((acc, c) => {
          const campaignConfig = mockCampaigns.find(camp => camp.name === c.campaign);
          if (campaignConfig?.showFinancials) {
              return acc + (c.amount || 0) * 0.15; // Example profitability
          }
          return acc;
      }, 0);
      
      const recoveries = filteredCases.filter(c => c.status === 'Resuelto' || c.status === 'Cerrado').length;

      return {
          generated: filteredCases.length,
          sent: filteredCases.filter(c => c.status === 'Resuelto' || c.status === 'Cerrado').length,
          incidents: filteredCases.filter(c => c.priority === 'Alta' && c.status !== 'Cerrado').length,
          profit,
          recoveries,
          showFinancials,
      };
  };

  useEffect(() => { fetchCases(); }, [fetchCases]);
  
  const availableCommercials = useMemo(() => {
    if (currentRole === 'Coordinador') {
      const coordinatorTeam = "Energía"; // Hardcoded for prototype
      return mockCommercials.filter(c => c.team === coordinatorTeam);
    }
    return mockCommercials;
  }, [currentRole]);

  return { 
    cases, 
    loading, 
    fetchCases, 
    createCase, 
    updateCase, 
    deleteCase,
    getKPIs,
    commercials: availableCommercials,
    campaigns: mockCampaigns,
  };
};
