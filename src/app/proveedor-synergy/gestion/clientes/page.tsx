
"use client";

import * as React from "react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { PlusCircle, Search, CheckCircle, XCircle, PlayCircle, Filter, Calendar as CalendarIcon, Upload, Map } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ClientCreationDialog } from "@/components/client-creation-dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import type { DateRange } from "react-day-picker";
import { Calendar } from "@/components/ui/calendar";
import { SalesUploadDialog } from "@/components/sales-upload-dialog";
import { Tour, TourStep } from "@/components/ui/tour";


type ProductContract = {
  name: string;
  type: string;
  status: 'Activa' | 'Caída';
  date: string;
  recordingUrl?: string | null;
};


// Mock data for clients and their products/contracts
const clients = [
    {
      id: "cli_001",
      name: "Empresa ABC",
      contact: "Ana García",
      email: "ana.garcia@empresaabc.com",
      phone: "+34 912 345 678",
      avatar: "https://placehold.co/100x100.png",
      products: [
        { name: "Luz - Tarifa Negocios", type: "Luz", status: 'Activa', date: '2024-08-10', recordingUrl: '#' },
        { name: "Servicio Mantenimiento Luz", type: "Servicio", status: 'Activa', date: '2024-08-10', recordingUrl: null }
      ],
    },
    {
      id: "cli_002",
      name: "Restaurante XYZ",
      contact: "Carlos Ruiz",
      email: "carlos.ruiz@restxyz.es",
      phone: "+34 934 567 890",
      avatar: "https://placehold.co/100x100.png",
      products: [
        { name: "Gas - RL.2 Invierno", type: "Gas", status: 'Activa', date: '2024-07-22', recordingUrl: '#' },
        { name: "Telefonía - Fibra + Móvil", type: "Telefonía", status: 'Caída', date: '2024-06-15', recordingUrl: '#' },
      ],
    },
     {
      id: "cli_003",
      name: "Particular S.L.",
      contact: "Luisa Fernández",
      email: "luisa.f@gmail.com",
      phone: "+34 600 111 222",
      avatar: "https://placehold.co/100x100.png",
      products: [
        { name: "Luz - Tarifa Plana 24h", type: "Luz", status: 'Activa', date: '2024-05-30', recordingUrl: '#' }
      ],
    }
  ];

  const tourSteps: TourStep[] = [
    {
        selector: '#clientes-title',
        title: 'Gestión de Clientes',
        content: 'Esta es la página principal para buscar, visualizar y gestionar la información y los contratos de tus clientes.',
    },
    {
        selector: '#add-client-btn',
        title: 'Añadir Cliente Manualmente',
        content: 'Usa este botón para abrir un formulario y registrar un nuevo cliente con sus datos básicos. Es útil para altas rápidas e individuales.',
    },
    {
        selector: '#bulk-upload-btn',
        title: 'Carga Masiva de Clientes',
        content: 'Si tienes un listado de clientes en un fichero Excel o CSV, puedes usar esta opción para importarlos todos a la vez. El sistema te permitirá mapear las columnas de tu archivo.',
    },
    {
        selector: '#filters-card',
        title: 'Filtros de Búsqueda',
        content: 'Utiliza estos filtros avanzados para encontrar clientes específicos. Puedes buscar por texto, campaña, comercial o por un rango de fechas de contratación.',
    },
    {
        selector: '#client-list-card',
        title: 'Listado de Clientes',
        content: 'Aquí aparecen los resultados de tu búsqueda. Cada tarjeta muestra un cliente, sus datos de contacto y una tabla con todos sus contratos, el estado de los mismos y un enlace a la grabación de la venta si existe.',
    },
];

export default function GestionClientesPage() {
  const [isClientDialogOpen, setIsClientDialogOpen] = React.useState(false);
  const [isUploadDialogOpen, setIsUploadDialogOpen] = React.useState(false);
  const [isTourOpen, setIsTourOpen] = React.useState(false);
  const [date, setDate] = React.useState<DateRange | undefined>({
    from: undefined,
    to: undefined,
  });

  return (
    <>
    <TooltipProvider>
    <div className="flex flex-1 flex-col p-4 md:p-8">
      <div className="flex items-center justify-between mb-6" id="clientes-title">
        <div>
            <h1 className="text-3xl font-bold">Gestión de Clientes</h1>
            <p className="text-muted-foreground">
                Busca, visualiza y gestiona la información y productos de tus clientes.
            </p>
        </div>
        <div className="flex gap-2">
            <Button variant="outline" onClick={() => setIsTourOpen(true)}>
                <Map className="mr-2 h-4 w-4"/>
                Hacer un Tour
            </Button>
            <Button variant="outline" onClick={() => setIsUploadDialogOpen(true)} id="bulk-upload-btn">
                <Upload className="mr-2 h-4 w-4" />
                Carga Masiva de Clientes
            </Button>
            <Button onClick={() => setIsClientDialogOpen(true)} id="add-client-btn">
                <PlusCircle className="mr-2 h-4 w-4" />
                Añadir Cliente Nuevo
            </Button>
        </div>
      </div>
      
      <Card className="mb-6" id="filters-card">
        <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg"><Filter className="h-5 w-5"/>Filtros de Búsqueda</CardTitle>
        </CardHeader>
        <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                 <div>
                    <Label htmlFor="search-text">Búsqueda General</Label>
                    <Input id="search-text" placeholder="Nombre, DNI/CIF, teléfono..."/>
                </div>
                <div>
                    <Label htmlFor="campaign-select">Campaña</Label>
                    <Select>
                        <SelectTrigger id="campaign-select">
                            <SelectValue placeholder="Todas las campañas" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="todas">Todas las campañas</SelectItem>
                            <SelectItem value="camp-1">Campaña Verano Luz y Gas</SelectItem>
                            <SelectItem value="camp-2">Campaña Ahorro Telefonía</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
                 <div>
                    <Label htmlFor="commercial-select">Comercial</Label>
                    <Select>
                        <SelectTrigger id="commercial-select">
                            <SelectValue placeholder="Todos los comerciales" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="todos">Todos los comerciales</SelectItem>
                            <SelectItem value="juan">Juan Pérez</SelectItem>
                            <SelectItem value="ana">Ana López</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
                 <div>
                    <Label>Fecha de Contratación</Label>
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
            </div>
        </CardContent>
      </Card>

      <div className="grid gap-6">
        {clients.length > 0 ? (
          clients.map((client, clientIndex) => (
             <Card key={client.id} id={clientIndex === 0 ? "client-list-card" : undefined}>
                <CardHeader className="flex flex-row items-center gap-4 space-y-0 pb-4">
                    <Avatar className="h-16 w-16">
                        <AvatarImage src={client.avatar} alt={client.name} data-ai-hint="logo" />
                        <AvatarFallback>{client.name.substring(0, 2)}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                        <CardTitle className="text-xl">{client.name}</CardTitle>
                        <CardDescription>
                            {client.contact} &middot; {client.email} &middot; {client.phone}
                        </CardDescription>
                    </div>
                </CardHeader>
                <CardContent>
                    <h4 className="font-semibold mb-2 mt-4">Contratos y Servicios</h4>
                    <div className="border rounded-lg overflow-hidden">
                        <Table>
                            <TableHeader>
                                <TableRow className="bg-gradient-to-r from-primary to-chart-1 text-white">
                                    <TableHead className="text-white">Producto / Servicio</TableHead>
                                    <TableHead className="text-white">Fecha Contratación</TableHead>
                                    <TableHead className="text-white">Estado</TableHead>
                                    <TableHead className="text-right text-white">Grabación</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {client.products.map((product, index) => (
                                    <TableRow key={index}>
                                        <TableCell className="font-medium">{product.name}</TableCell>
                                        <TableCell>{product.date}</TableCell>
                                        <TableCell>
                                            <Badge variant={product.status === 'Activa' ? 'default' : 'destructive'} className={cn(product.status === 'Activa' && "bg-green-600 hover:bg-green-700")}>
                                               {product.status === 'Activa' ? <CheckCircle className="h-4 w-4 mr-1"/> : <XCircle className="h-4 w-4 mr-1"/>}
                                               {product.status}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            {product.recordingUrl ? (
                                                <Tooltip>
                                                    <TooltipTrigger asChild>
                                                         <Button variant="outline" size="icon" asChild>
                                                            <a href={product.recordingUrl} target="_blank" rel="noopener noreferrer">
                                                                <PlayCircle className="h-4 w-4"/>
                                                            </a>
                                                        </Button>
                                                    </TooltipTrigger>
                                                    <TooltipContent>
                                                        <p>Escuchar grabación de la venta</p>
                                                    </TooltipContent>
                                                </Tooltip>
                                            ) : (
                                                <span className="text-xs text-muted-foreground">No disponible</span>
                                            )}
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                </CardContent>
            </Card>
          ))
        ) : (
            <div className="text-center py-20 border-2 border-dashed rounded-lg">
              <h3 className="text-xl font-medium">No hay clientes en el sistema</h3>
              <p className="text-md text-muted-foreground mt-2">
                Comienza añadiendo tu primer cliente para ver su información aquí.
              </p>
            </div>
        )}
      </div>
    </div>
    <ClientCreationDialog open={isClientDialogOpen} onOpenChange={setIsClientDialogOpen} onClientCreated={(newClient) => console.log('New client created:', newClient)} />
    <SalesUploadDialog open={isUploadDialogOpen} onOpenChange={setIsUploadDialogOpen} />
    </TooltipProvider>
    <Tour steps={tourSteps} isOpen={isTourOpen} onOpenChange={setIsTourOpen} />
    </>
  );
}
