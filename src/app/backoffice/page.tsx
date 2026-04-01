
"use client";

import React, { useState, useEffect, useMemo } from "react";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuCheckboxItem, DropdownMenuTrigger, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { Label } from "@/components/ui/label";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { BarChart, Bar, ComposedChart, Line, CartesianGrid, XAxis, YAxis, Legend, ResponsiveContainer } from "recharts";
import { cn } from "@/lib/utils";
import { useAuth } from "@/context/auth-context";
import { ShieldCheck, Target, Award, Filter, Calendar as CalendarIcon, Package, AlertTriangle, UserCheck } from "lucide-react";
import type { DateRange } from "react-day-picker";
import { useBackofficeVicidial, type CasoVicidial } from "@/hooks/useBackofficeVicidial";
import KanbanPremium from "./kanban-premium";
import { MultiSelectFilter } from "@/components/ui/multi-select-filter";
import ToastNotification from "@/components/toast-notification";
import type { DragEndEvent } from '@dnd-kit/core';
import { useLiveOrders } from "@/hooks/useLiveOrders";
import { CaseDetailPanel } from "@/components/case-detail-panel";


export default function BackofficeDashboardPage() {
  const { user, currentRole } = useAuth();
  const { orders, setOrders } = useLiveOrders(); // Live data hook
  const [columns, setColumns] = useState<{ [key: string]: any[] }>({});
  const [selectedCase, setSelectedCase] = useState<CasoVicidial | null>(null);
  const [isPanelOpen, setIsPanelOpen] = useState(false);


  const { commercials, campaigns, getKPIs } = useBackofficeVicidial();

  const [dateRange, setDateRange] = React.useState<DateRange | undefined>({ from: new Date(2024, 0, 1), to: new Date() });
  const [selectedCommercials, setSelectedCommercials] = React.useState<string[]>([]);
  const [selectedCampaigns, setSelectedCampaigns] = React.useState<string[]>([]);
  const [selectedPriorities, setSelectedPriorities] = React.useState<string[]>([]);
  
  const commercialsOptions = useMemo(() => commercials.map(c => ({ value: c.value, label: c.label })), [commercials]);
  const campaignOptions = useMemo(() => campaigns.map(c => ({ value: c.name, label: c.name })), [campaigns]);
  const priorityOptions = [{ value: "Alta", label: "Alta" }, { value: "Media", label: "Media" }, { value: "Baja", label: "Baja" }];


  const filteredCases = useMemo(() => {
    return orders.filter(c => {
      const caseDate = new Date(c.date);
      const inDateRange = (!dateRange?.from || !dateRange?.to) || (caseDate >= dateRange.from && caseDate <= dateRange.to);
      const matchCommercial = selectedCommercials.length === 0 || (c.commercialId && selectedCommercials.includes(c.commercialId));
      const matchCampaign = selectedCampaigns.length === 0 || (c.campaign && selectedCampaigns.includes(c.campaign));
      const matchPriority = selectedPriorities.length === 0 || (c.priority && selectedPriorities.includes(c.priority));
      return inDateRange && matchCommercial && matchCampaign && matchPriority;
    });
  }, [orders, dateRange, selectedCommercials, selectedCampaigns, selectedPriorities]);
  
   useEffect(() => {
    const STATUSES: any[] = ["Abierto", "En Progreso", "Resuelto", "Cerrado"];
    const col: { [key: string]: any[] } = {};
    STATUSES.forEach(status => {
      col[status] = filteredCases.filter(o => o.status === status);
    });
    setColumns(col);
  }, [filteredCases]);

  const kpis = useMemo(() => getKPIs({ cases: filteredCases }), [filteredCases, getKPIs]);

  const criticalAlertMessage = kpis.incidents > 0 ? `Hay ${kpis.incidents} casos críticos que requieren atención inmediata.` : "";
  
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
        setOrders((prevOrders) => {
            const activeIndex = prevOrders.findIndex(o => o.id === active.id);
            if (activeIndex === -1) return prevOrders;

            const newOrders = [...prevOrders];
            const [movedOrder] = newOrders.splice(activeIndex, 1);
            
            movedOrder.status = over.id as any;
            
            // Find a target index to place the item correctly
            const overIndex = newOrders.findIndex(o => o.status === over.id);
            if (overIndex !== -1) {
                newOrders.splice(overIndex, 0, movedOrder);
            } else {
                newOrders.push(movedOrder); // Add to end if column is empty
            }

            // API call to update status would go here
            return newOrders;
        });
    }
  };

  const handleCardClick = (caso: CasoVicidial) => {
    setSelectedCase(caso);
    setIsPanelOpen(true);
  };


  return (
    <>
    <div className="space-y-6 p-4 md:p-8">
      <ToastNotification message={criticalAlertMessage} severity="high" />
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold">Dashboard y Pipeline de Backoffice</h2>
      </div>

       <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg"><Filter className="h-5 w-5"/>Filtros</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
                <Label>Rango de Fechas</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="w-full justify-start text-left font-normal mt-1">
                      <CalendarIcon className="mr-2 h-4 w-4"/>
                      {dateRange?.from && dateRange?.to ? `${format(dateRange.from,"LLL dd, y")} - ${format(dateRange.to,"LLL dd, y")}` : "Selecciona un rango"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar mode="range" selected={dateRange} onSelect={setDateRange} numberOfMonths={2}/>
                  </PopoverContent>
                </Popover>
            </div>
             <div>
                <Label>Comerciales</Label>
                <MultiSelectFilter options={commercialsOptions} selected={selectedCommercials} onChange={setSelectedCommercials} placeholder="Filtrar comerciales..." />
            </div>
             <div>
                <Label>Campañas</Label>
                <MultiSelectFilter options={campaignOptions} selected={selectedCampaigns} onChange={setSelectedCampaigns} placeholder="Filtrar campañas..." />
            </div>
            <div>
                <Label>Prioridad</Label>
                <MultiSelectFilter options={priorityOptions} selected={selectedPriorities} onChange={setSelectedPriorities} placeholder="Filtrar prioridad..." />
            </div>
        </CardContent>
      </Card>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-blue-50 dark:bg-blue-900/20"><CardHeader className="pb-2"><CardTitle className="text-sm">Casos Generados</CardTitle></CardHeader><CardContent><p className="text-2xl font-bold">{kpis.generated}</p></CardContent></Card>
        <Card className="bg-green-50 dark:bg-green-900/20"><CardHeader className="pb-2"><CardTitle className="text-sm">Casos Resueltos</CardTitle></CardHeader><CardContent><p className="text-2xl font-bold">{kpis.sent}</p></CardContent></Card>
        <Card className={cn("bg-yellow-50 dark:bg-yellow-900/20", kpis.incidents > 0 && "animate-pulse border-2 border-destructive")}>
            <CardHeader className="pb-2"><CardTitle className="text-sm">Incidencias Críticas</CardTitle></CardHeader>
            <CardContent><p className="text-2xl font-bold">{kpis.incidents}</p></CardContent>
        </Card>
        <Card className={cn("bg-indigo-50 dark:bg-indigo-900/20", !kpis.showFinancials && 'bg-gray-50 dark:bg-gray-800/20')}>
            <CardHeader className="pb-2">
                <CardTitle className="text-sm">{kpis.showFinancials ? "Rentabilidad (€)" : "Recuperaciones"}</CardTitle>
            </CardHeader>
            <CardContent>
                <p className="text-2xl font-bold">{kpis.showFinancials ? kpis.profit.toFixed(2) : kpis.recoveries}</p>
            </CardContent>
        </Card>
      </div>

      <KanbanPremium 
        orders={filteredCases} 
        columns={columns} 
        onDragEnd={handleDragEnd}
        onCardClick={handleCardClick}
      />
    </div>
    <CaseDetailPanel 
        caseData={selectedCase} 
        open={isPanelOpen} 
        onOpenChange={(isOpen) => {
          setIsPanelOpen(isOpen);
          if (!isOpen) setSelectedCase(null);
        }}
    />
    </>
  );
};
