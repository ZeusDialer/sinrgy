
"use client";

import * as React from "react";
import { format } from "date-fns";
import { Calendar as CalendarIcon, Filter, Upload, PlayCircle, Map } from "lucide-react";
import type { DateRange } from "react-day-picker";

import { cn } from "@/lib/utils";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { SalesUploadDialog } from "@/components/sales-upload-dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Tour, TourStep } from "@/components/ui/tour";

// New unified contract data model
const contracts = [
  { 
    id: '1', 
    idContrato: 'C-123', 
    date: '2024-08-01', 
    commercial: 'Juan Pérez', 
    customer: 'Empresa ABC', 
    dni: 'B12345678', 
    phone: '912345678', 
    campaign: 'Campaña Verano Luz y Gas',
    status: 'Activa', 
    commission: 20.00, 
    comentarios: 'Cliente pregunta por oferta de gas.',
    recordingUrl: '#',
    extra_data: {
      "ID Producto": "LUZ-TP24",
      "Producto": "Luz - Tarifa Plana 24h",
      "CUPS Luz": "ES0021000000000001AB0F",
    }
  },
  { 
    id: '2', 
    idContrato: 'C-124', 
    date: '2024-08-02', 
    commercial: 'Ana López', 
    customer: 'Particular S.L.', 
    dni: '12345678A', 
    phone: '612345678', 
    campaign: 'Campaña Verano Luz y Gas',
    status: 'Pendiente', 
    commission: 15.00, 
    comentarios: 'Verificar dirección de instalación.',
    recordingUrl: '#',
    extra_data: {
      "ID Producto": "GAS-RL2",
      "Producto": "Gas - RL.2 Invierno",
      "CUPS Gas": "ES0022000000000002CD1F",
    }
  },
  { 
    id: '3', 
    idContrato: 'C-125', 
    date: '2024-08-03', 
    commercial: 'Juan Pérez', 
    customer: 'Restaurante XYZ', 
    dni: 'B87654321', 
    phone: '934567890', 
    campaign: 'Campaña Ahorro Telefonía',
    status: 'Cancelada', 
    commission: 0.00, 
    comentarios: 'Cancelado por el cliente. No estaba conforme.',
    recordingUrl: null,
    extra_data: {
      "ID Producto": "TEL-FIBRA",
      "Producto": "Telefonía - Fibra + Móvil",
      "Número Portado": "934567890",
      "Operador Origen": "Telefónica"
    }
  },
  { 
    id: '4', 
    idContrato: 'C-126', 
    date: '2024-08-05', 
    commercial: 'Carlos García', 
    customer: 'Oficinas Centrales', 
    dni: 'A08987654', 
    phone: '910987654',
    campaign: 'Campaña Verano Luz y Gas',
    status: 'Activa', 
    commission: 50.00, 
    comentarios: '',
    recordingUrl: '#',
    extra_data: {
      "ID Producto": "PACK-LUZGAS",
      "Producto": "Luz + Gas Pack Ahorro",
      "CUPS Luz": "ES0021000000000003EF2F",
      "CUPS Gas": "ES0022000000000004GH3F",
    }
  },
];

const tourSteps: TourStep[] = [
    {
        selector: '#contratos-title',
        title: 'Gestión de Contratos',
        content: 'Esta es la página central para supervisar y auditar todos los contratos registrados en el sistema.',
    },
    {
        selector: '#bulk-upload-btn',
        title: 'Carga Masiva de Ventas',
        content: 'Usa este botón para importar múltiples contratos a la vez desde un fichero Excel o CSV. El sistema te permitirá mapear las columnas para una importación flexible.',
    },
    {
        selector: '#filters-card',
        title: 'Filtros Avanzados',
        content: 'Utiliza estos filtros para encontrar contratos específicos. Puedes buscar por rango de fechas, estado del contrato o por el comercial que realizó la venta.',
    },
    {
        selector: '#contracts-table',
        title: 'Listado de Contratos',
        content: 'Aquí aparecen los resultados. Puedes ver todos los detalles, incluyendo los datos específicos de la campaña, el estado y un enlace a la grabación de la venta.',
    },
];

export default function GestionVentasPage() {
  const [date, setDate] = React.useState<DateRange | undefined>({
    from: undefined,
    to: undefined,
  });
  const [isUploadDialogOpen, setIsUploadDialogOpen] = React.useState(false);
  const [isTourOpen, setIsTourOpen] = React.useState(false);
  const [statusFilter, setStatusFilter] = React.useState("todos");
  const [commercialFilter, setCommercialFilter] = React.useState("todos");

  const filteredContracts = React.useMemo(() => {
    return contracts.filter(contract => {
        const contractDate = new Date(contract.date);
        const isDateInRange = !date?.from || !date?.to ? true : contractDate >= date.from && contractDate <= date.to;
        const isStatusMatch = statusFilter === 'todos' || contract.status === statusFilter;
        const isCommercialMatch = commercialFilter === 'todos' || contract.commercial === commercialFilter;
        return isDateInRange && isStatusMatch && isCommercialMatch;
    });
  }, [date, statusFilter, commercialFilter]);


  const getStatusBadge = (status: string) => {
    switch (status) {
        case 'Activa': return 'default';
        case 'Pendiente': return 'secondary';
        case 'Cancelada': return 'destructive';
        default: return 'outline';
    }
  }

  return (
    <>
    <TooltipProvider>
    <div className="flex flex-1 flex-col p-4 md:p-8">
      <div className="flex items-center justify-between mb-6" id="contratos-title">
        <div>
          <h1 className="text-3xl font-bold">Gestión de Contratos</h1>
          <p className="text-muted-foreground">
            Visualiza, filtra y carga todos los contratos del sistema.
          </p>
        </div>
        <div className="flex items-center gap-2">
            <Button variant="outline" onClick={() => setIsTourOpen(true)}>
                <Map className="mr-2 h-4 w-4"/>
                Hacer un Tour
            </Button>
            <SalesUploadDialog open={isUploadDialogOpen} onOpenChange={setIsUploadDialogOpen}>
                <Button onClick={() => setIsUploadDialogOpen(true)} id="bulk-upload-btn">
                    <Upload className="mr-2 h-4 w-4" />
                    Carga Masiva de Ventas
                </Button>
            </SalesUploadDialog>
        </div>
      </div>

      {/* Filters Section */}
      <Card className="mb-6" id="filters-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Filter className="h-5 w-5"/>
            <span>Filtros</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Rango de Fechas</label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    id="date"
                    variant={"outline"}
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !date && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {date?.from ? (
                      date.to ? (
                        <>
                          {format(date.from, "LLL dd, y")} -{" "}
                          {format(date.to, "LLL dd, y")}
                        </>
                      ) : (
                        format(date.from, "LLL dd, y")
                      )
                    ) : (
                      <span>Selecciona un rango</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    initialFocus
                    mode="range"
                    defaultMonth={date?.from}
                    selected={date}
                    onSelect={setDate}
                    numberOfMonths={2}
                  />
                </PopoverContent>
              </Popover>
            </div>
            <div>
              <label htmlFor="status-select" className="text-sm font-medium mb-2 block">Estado Final</label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger id="status-select">
                  <SelectValue placeholder="Todos los estados" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="todos">Todos los estados</SelectItem>
                  <SelectItem value="Activa">Activa</SelectItem>
                  <SelectItem value="Pendiente">Pendiente</SelectItem>
                  <SelectItem value="Cancelada">Cancelada</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label htmlFor="commercial-select" className="text-sm font-medium mb-2 block">Comercial</label>
              <Select value={commercialFilter} onValueChange={setCommercialFilter}>
                <SelectTrigger id="commercial-select">
                  <SelectValue placeholder="Todos los comerciales" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="todos">Todos los comerciales</SelectItem>
                  <SelectItem value="Juan Pérez">Juan Pérez</SelectItem>
                  <SelectItem value="Ana López">Ana López</SelectItem>
                  <SelectItem value="Carlos García">Carlos García</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end">
              {/* The filtering is now real-time, so this button is not strictly necessary but kept for UI consistency */}
              <Button className="w-full" disabled>Aplicar Filtros</Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card id="contracts-table">
        <CardHeader>
          <CardTitle>Listado de Contratos</CardTitle>
          <CardDescription>Aquí aparecerán todos los contratos con sus filtros correspondientes. Se han encontrado {filteredContracts.length} resultados.</CardDescription>
        </CardHeader>
        <CardContent>
            <div className="rounded-lg border overflow-hidden">
                <Table>
                    <TableHeader>
                        <TableRow className="bg-gradient-to-r from-primary to-chart-1 text-white">
                            <TableHead className="text-white rounded-tl-lg">ID Contrato</TableHead>
                            <TableHead className="text-white">Fecha</TableHead>
                            <TableHead className="text-white">Comercial</TableHead>
                            <TableHead className="text-white">Cliente</TableHead>
                            <TableHead className="text-white">Campaña</TableHead>
                            <TableHead className="text-white">Detalle Específico</TableHead>
                            <TableHead className="text-white">Estado</TableHead>
                            <TableHead className="text-white">Grabación</TableHead>
                            <TableHead className="text-right text-white rounded-tr-lg">Comisión (€)</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {filteredContracts.map((contract) => (
                            <TableRow key={contract.id}>
                                <TableCell className="font-medium">{contract.idContrato}</TableCell>
                                <TableCell>{format(new Date(contract.date + 'T00:00:00'), "dd/MM/yyyy")}</TableCell>
                                <TableCell>{contract.commercial}</TableCell>
                                <TableCell>
                                    <Tooltip>
                                        <TooltipTrigger asChild>
                                            <span>{contract.customer}</span>
                                        </TooltipTrigger>
                                        <TooltipContent>
                                            <p><strong>DNI/CIF:</strong> {contract.dni}</p>
                                            <p><strong>Teléfono:</strong> {contract.phone}</p>
                                        </TooltipContent>
                                    </Tooltip>
                                </TableCell>
                                <TableCell>{contract.campaign}</TableCell>
                                <TableCell>
                                    <Tooltip>
                                        <TooltipTrigger asChild>
                                            <Badge variant="outline">Ver Datos</Badge>
                                        </TooltipTrigger>
                                        <TooltipContent>
                                        {Object.entries(contract.extra_data).map(([key, value]) => (
                                            <p key={key}><strong>{key}:</strong> {value}</p>
                                        ))}
                                        </TooltipContent>
                                    </Tooltip>
                                </TableCell>
                                <TableCell>
                                    <Badge variant={getStatusBadge(contract.status) as any}>{contract.status}</Badge>
                                </TableCell>
                                <TableCell className="text-center">
                                    {contract.recordingUrl ? (
                                        <Tooltip>
                                            <TooltipTrigger asChild>
                                                <Button variant="outline" size="icon" asChild>
                                                    <a href={contract.recordingUrl} target="_blank" rel="noopener noreferrer">
                                                        <PlayCircle className="h-4 w-4"/>
                                                    </a>
                                                </Button>
                                            </TooltipTrigger>
                                            <TooltipContent>
                                                <p>Escuchar grabación de la venta</p>
                                            </TooltipContent>
                                        </Tooltip>
                                    ) : (
                                        <span className="text-xs text-muted-foreground">N/A</span>
                                    )}
                                </TableCell>
                                <TableCell className="text-right">{contract.commission.toFixed(2)}</TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
        </CardContent>
      </Card>
      
    </div>
    </TooltipProvider>
    <Tour steps={tourSteps} isOpen={isTourOpen} onOpenChange={setIsTourOpen} />
    </>
  );
}
