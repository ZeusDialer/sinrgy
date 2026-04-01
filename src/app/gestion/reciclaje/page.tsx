
"use client";

import * as React from "react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { Calendar as CalendarIcon, Filter, Download, Trash2, Check, User, RotateCw, Map } from "lucide-react";
import type { DateRange } from "react-day-picker";
import * as XLSX from 'xlsx';

import { cn } from "@/lib/utils";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { MultiSelectFilter } from "@/components/ui/multi-select-filter";
import { useAuth } from "@/context/auth-context";
import { Tour, TourStep } from "@/components/ui/tour";

type LeadStatus = 'Pendiente' | 'Descargado';

type RecyclableLead = {
  id: string;
  customerName: string;
  phone: string;
  originalProduct: string;
  originalCommercial: string;
  team: string;
  churnDate: string;
  status: LeadStatus;
};

// Mock data, in a real scenario this would come from a database query
const initialLeads: RecyclableLead[] = [
  { id: 'lead-001', customerName: 'Restaurante XYZ', phone: '934567890', originalProduct: 'Telefonía - Fibra + Móvil', originalCommercial: 'Juan Pérez', team: 'Energía', churnDate: '2024-08-10', status: 'Pendiente' },
  { id: 'lead-002', customerName: 'Marcos Soler', phone: '611223344', originalProduct: 'Luz - Tarifa Negocios', originalCommercial: 'Ana López', team: 'Energía', churnDate: '2024-07-25', status: 'Pendiente' },
  { id: 'lead-003', customerName: 'Oficinas Center', phone: '912998877', originalProduct: 'Gas - RL.3 Invierno', originalCommercial: 'Carlos García', team: 'Telefonía', churnDate: '2024-08-01', status: 'Descargado' },
  { id: 'lead-004', customerName: 'Ferretería Industrial', phone: '955667788', originalProduct: 'Luz + Gas Pack Ahorro', originalCommercial: 'Juan Pérez', team: 'Energía', churnDate: '2024-06-15', status: 'Pendiente' },
];

const commercials = [
    { value: "Juan Pérez", label: "Juan Pérez", team: 'Energía' },
    { value: "Ana López", label: "Ana López", team: 'Energía' },
    { value: "Carlos García", label: "Carlos García", team: 'Telefonía' },
];

const tourSteps: TourStep[] = [
    {
        selector: '#reciclaje-title',
        title: 'Recuperación de Leads',
        content: 'Esta herramienta te permite identificar y descargar los datos de clientes que causaron baja para poder contactarlos de nuevo con una nueva oferta.',
    },
    {
        selector: '#filters-card',
        title: 'Filtros de Búsqueda',
        content: 'Usa los filtros para encontrar leads específicos. Puedes buscar por el comercial original que hizo la venta o por el rango de fechas en que se produjo la baja.',
        placement: 'bottom',
    },
    {
        selector: '#download-buttons',
        title: 'Descargar Base de Datos',
        content: 'Puedes descargar solo los leads que selecciones en la tabla o descargar todos los que estén pendientes y cumplan con los filtros aplicados. Al descargar, su estado cambiará a "Descargado".',
        placement: 'bottom'
    },
    {
        selector: '#leads-table',
        title: 'Listado de Leads y Asignación',
        content: 'Cada comercial tiene su propia "lista de reciclaje" para intentar recuperar a sus clientes. Si un comercial es dado de baja, desde el panel de coordinación podrás reasignar sus leads a otro agente para no perder la oportunidad.',
        placement: 'top',
    },
];

export default function ReciclajeLeadsPage() {
    const { toast } = useToast();
    const { currentRole } = useAuth();
    const isCoordinator = currentRole === 'Coordinador';
    // Hardcoded team for coordinator prototype
    const coordinatorTeam = 'Energía';
    
    const [leads, setLeads] = React.useState(initialLeads);
    const [date, setDate] = React.useState<DateRange | undefined>({ from: new Date(2024, 5, 1), to: new Date() });
    
    const availableCommercials = React.useMemo(() => 
        isCoordinator ? commercials.filter(c => c.team === coordinatorTeam) : commercials,
    [isCoordinator, coordinatorTeam]);

    const [selectedCommercials, setSelectedCommercials] = React.useState<string[]>([]);
    const [selection, setSelection] = React.useState<string[]>([]);
    const [isTourOpen, setIsTourOpen] = React.useState(false);

    const filteredLeads = React.useMemo(() => {
        return leads.filter(lead => {
            const leadDate = new Date(lead.churnDate);
            const isDateInRange = date?.from && date?.to ? leadDate >= date.from && leadDate <= date.to : true;
            const isCommercialMatch = selectedCommercials.length === 0 || selectedCommercials.includes(lead.originalCommercial);
            const isTeamMatch = !isCoordinator || lead.team === coordinatorTeam;
            return isDateInRange && isCommercialMatch && isTeamMatch;
        });
    }, [leads, date, selectedCommercials, isCoordinator, coordinatorTeam]);
    
    const handleSelectAll = (checked: boolean | string) => {
        if (checked) {
            setSelection(filteredLeads.map(l => l.id));
        } else {
            setSelection([]);
        }
    };

    const handleSelectRow = (id: string, checked: boolean) => {
        if (checked) {
            setSelection(prev => [...prev, id]);
        } else {
            setSelection(prev => prev.filter(rowId => rowId !== id));
        }
    };

    const handleDownload = (leadsToDownload: RecyclableLead[]) => {
        if(leadsToDownload.length === 0) {
            toast({
                variant: 'destructive',
                title: 'No hay leads que descargar',
                description: 'No hay leads pendientes que cumplan los criterios seleccionados.',
            });
            return;
        }

        const dataForSheet = leadsToDownload.map(lead => ({
            'Nombre Cliente': lead.customerName,
            'Teléfono': lead.phone,
            'Producto Anterior': lead.originalProduct,
            'Comercial Original': lead.originalCommercial,
            'Fecha de Baja': lead.churnDate,
        }));
        
        const worksheet = XLSX.utils.json_to_sheet(dataForSheet);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Leads Reciclaje');
        XLSX.writeFile(workbook, `reciclaje_leads_${format(new Date(), 'yyyy-MM-dd')}.xlsx`);

        // Mark downloaded leads as "Descargado"
        const downloadedIds = leadsToDownload.map(l => l.id);
        setLeads(prev => prev.map(lead => downloadedIds.includes(lead.id) ? { ...lead, status: 'Descargado' } : lead));
        setSelection([]);

        toast({
            title: 'Exportación Exitosa',
            description: `${leadsToDownload.length} leads han sido exportados a Excel.`,
        });
    };

    const isAllSelected = selection.length > 0 && selection.length === filteredLeads.length;
    const isIndeterminate = selection.length > 0 && selection.length < filteredLeads.length;

  return (
    <>
    <div className="flex flex-1 flex-col p-4 md:p-8">
      <div className="flex items-center justify-between mb-6" id="reciclaje-title">
        <div>
            <h1 className="text-3xl font-bold">Reciclaje de Leads</h1>
            <p className="text-muted-foreground">
                Descarga y gestiona bases de datos para reasignar leads de baja.
            </p>
        </div>
         <Button variant="outline" onClick={() => setIsTourOpen(true)}>
            <Map className="mr-2 h-4 w-4" />
            Hacer un Tour
        </Button>
      </div>
      
       <Card className="mb-6" id="filters-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Filter className="h-5 w-5"/>
            <span>Filtros</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-span-2">
              <label className="text-sm font-medium mb-2 block">Rango de Fechas de Baja</label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button id="date" variant={"outline"} className={cn("w-full justify-start text-left font-normal", !date && "text-muted-foreground")}>
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {date?.from ? (date.to ? (<>{format(date.from, "LLL dd, y", { locale: es })} - {format(date.to, "LLL dd, y", { locale: es })}</>) : (format(date.from, "LLL dd, y"))) : (<span>Selecciona un rango</span>)}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar initialFocus mode="range" defaultMonth={date?.from} selected={date} onSelect={setDate} numberOfMonths={2} locale={es} />
                </PopoverContent>
              </Popover>
            </div>
            <div>
                <label htmlFor="commercial-select" className="text-sm font-medium mb-2 block">Comercial</label>
                <MultiSelectFilter
                    options={availableCommercials}
                    selected={selectedCommercials}
                    onChange={setSelectedCommercials}
                    placeholder="Todos los comerciales..."
                />
            </div>
            <div className="flex items-end">
              <Button className="w-full">Aplicar Filtros</Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card id="leads-table">
        <CardHeader>
          <CardTitle>Listado de Leads para Reciclar</CardTitle>
          <CardDescription>Selecciona los leads que deseas exportar o descarga todos los pendientes.</CardDescription>
        </CardHeader>
        <CardContent>
            <div className="flex items-center gap-4 mb-4" id="download-buttons">
                <Button onClick={() => handleDownload(filteredLeads.filter(l => selection.includes(l.id)))} disabled={selection.length === 0}>
                    <Download className="mr-2 h-4 w-4" />
                    Descargar Selección ({selection.length})
                </Button>
                 <Button variant="secondary" onClick={() => handleDownload(leads.filter(l => l.status === 'Pendiente'))}>
                    <Download className="mr-2 h-4 w-4" />
                    Descargar Todos los Pendientes
                </Button>
            </div>
            <div className="border rounded-md">
                <Table>
                    <TableHeader>
                        <TableRow className="bg-gradient-to-r from-primary to-chart-1 text-white">
                            <TableHead className="w-[50px] rounded-tl-lg">
                                <Checkbox onCheckedChange={handleSelectAll} checked={isAllSelected} aria-label="Seleccionar todo" className="border-white data-[state=checked]:bg-white data-[state=checked]:text-primary" />
                            </TableHead>
                            <TableHead className="text-white">Cliente</TableHead>
                            <TableHead className="text-white">Comercial Original</TableHead>
                            <TableHead className="text-white">Fecha de Baja</TableHead>
                            <TableHead className="text-white">Estado</TableHead>
                            <TableHead className="text-white rounded-tr-lg">Acciones</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {filteredLeads.length > 0 ? filteredLeads.map((lead) => (
                            <TableRow key={lead.id} data-state={selection.includes(lead.id) && "selected"}>
                                <TableCell>
                                    <Checkbox onCheckedChange={(checked) => handleSelectRow(lead.id, !!checked)} checked={selection.includes(lead.id)}/>
                                </TableCell>
                                <TableCell className="font-medium">{lead.customerName}<br/><span className="text-xs text-muted-foreground">{lead.phone}</span></TableCell>
                                <TableCell>{lead.originalCommercial}</TableCell>
                                <TableCell>{format(new Date(lead.churnDate), 'dd/MM/yyyy')}</TableCell>
                                <TableCell>
                                    <Badge variant={lead.status === 'Pendiente' ? 'secondary' : 'default'}>
                                        {lead.status === 'Pendiente' ? <RotateCw className="mr-2 h-3 w-3" /> : <Check className="mr-2 h-3 w-3" />}
                                        {lead.status}
                                    </Badge>
                                </TableCell>
                                <TableCell>
                                    <Button variant="ghost" size="icon"><User className="h-4 w-4"/></Button>
                                    <Button variant="ghost" size="icon" className="text-destructive"><Trash2 className="h-4 w-4"/></Button>
                                </TableCell>
                            </TableRow>
                        )) : (
                        <TableRow>
                            <TableCell colSpan={6} className="h-24 text-center">
                                No hay leads que cumplan los criterios de búsqueda.
                            </TableCell>
                        </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>
        </CardContent>
      </Card>
    </div>
    <Tour steps={tourSteps} isOpen={isTourOpen} onOpenChange={setIsTourOpen} />
    </>
  );
}
