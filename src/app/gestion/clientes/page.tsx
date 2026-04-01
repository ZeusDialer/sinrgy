
"use client";

import * as React from "react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { PlusCircle, Search, CheckCircle, XCircle, PlayCircle, Filter, Calendar as CalendarIcon, Upload, Map, MessageSquare, Mail, Phone } from "lucide-react";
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
import { MessageCreationDialog, type MessageDialogProps } from "@/components/message-creation-dialog";
import type { Campaign } from "@/app/gestion/campanas/page";
import { useToast } from "@/hooks/use-toast";


type ProductContract = {
  name: string;
  type: string;
  status: 'Activa' | 'Caída';
  date: string;
  recordingUrl?: string | null;
  campaign: string;
  commercial: string;
};

// Mock data for clients and their products/contracts
const clients = [
    {
      id: "cli_001",
      name: "Empresa ABC",
      contact: "Ana García",
      email: "ana.garcia@empresaabc.com",
      phone: "912345678",
      dni: 'B12345678',
      avatar: "https://placehold.co/100x100.png",
      products: [
        { name: "Luz - Tarifa Negocios", type: "Luz", status: 'Activa', date: '2024-08-10', recordingUrl: '#', campaign: 'Campaña Verano Luz y Gas', commercial: 'Juan Pérez' },
        { name: "Servicio Mantenimiento Luz", type: "Servicio", status: 'Activa', date: '2024-08-10', recordingUrl: null, campaign: 'Campaña Verano Luz y Gas', commercial: 'Juan Pérez' }
      ],
    },
    {
      id: "cli_002",
      name: "Restaurante XYZ",
      contact: "Carlos Ruiz",
      email: "carlos.ruiz@restxyz.es",
      phone: "934567890",
      dni: 'B87654321',
      avatar: "https://placehold.co/100x100.png",
      products: [
        { name: "Gas - RL.2 Invierno", type: "Gas", status: 'Activa', date: '2024-07-22', recordingUrl: '#', campaign: 'Campaña Verano Luz y Gas', commercial: 'Juan Pérez' },
        { name: "Venta Merch", type: "TPV Virtual", status: 'Activa', date: '2024-08-15', recordingUrl: null, campaign: 'Venta de Merchandising', commercial: 'Ana López' },
      ],
    },
     {
      id: "cli_003",
      name: "Particular S.L.",
      contact: "Luisa Fernández",
      email: "luisa.f@gmail.com",
      phone: "600111222",
      dni: 'A11223344',
      avatar: "https://placehold.co/100x100.png",
      products: [
        { name: "Luz - Tarifa Plana 24h", type: "Luz", status: 'Activa', date: '2024-05-30', recordingUrl: '#', campaign: 'Campaña Verano Luz y Gas', commercial: 'Ana López' }
      ],
    }
  ];

  const mockCampaigns: Campaign[] = [
    { id: 'camp-1', name: 'Campaña Verano Luz y Gas', type: 'Energía', fields: [], status: 'Activa', invoicingType: 'recurring', companyId: 'comp-1', createClientProfile: true, showFinancials: true },
    { id: 'camp-2', name: 'Campaña Ahorro Telefonía', type: 'Telefonía', fields: [], status: 'Activa', invoicingType: 'recurring', companyId: 'comp-1', createClientProfile: true, showFinancials: false },
    { id: 'camp-4', name: 'Venta de Merchandising', type: 'TPV Virtual', fields: [], status: 'Activa', invoicingType: 'single', companyId: 'comp-1', createClientProfile: false, showFinancials: true }, // No crea portal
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
  const { toast } = useToast();
  const [isClientDialogOpen, setIsClientDialogOpen] = React.useState(false);
  const [isUploadDialogOpen, setIsUploadDialogOpen] = React.useState(false);
  const [isTourOpen, setIsTourOpen] = React.useState(false);
  const [date, setDate] = React.useState<DateRange | undefined>({ from: undefined, to: undefined });
  const [searchText, setSearchText] = React.useState("");
  const [selectedCampaign, setSelectedCampaign] = React.useState("todas");
  const [selectedCommercial, setSelectedCommercial] = React.useState("todos");
  
  const [isMessageDialogOpen, setIsMessageDialogOpen] = React.useState(false);
  const [messageDialogProps, setMessageDialogProps] = React.useState<Omit<MessageDialogProps, 'open' | 'onOpenChange'>>({});

  const handleSendMessage = (client: typeof clients[0], hasPortal: boolean) => {
    if (hasPortal) {
        setMessageDialogProps({
            initialTo: [client.email],
            initialSubject: `Consulta sobre servicios de ${client.name}`,
        });
        setIsMessageDialogOpen(true);
    } else {
        window.location.href = `mailto:${client.email}?subject=Consulta sobre servicios de ${client.name}`;
    }
  }
  
  const handleCallClient = (client: typeof clients[0]) => {
      toast({
          title: "Iniciando llamada...",
          description: `Se está conectando la llamada al número ${client.phone} para el cliente ${client.name}.`
      });
      // In a real app, this would call a backend service that triggers the Vicidial API
      console.log(`Calling client ${client.name} at ${client.phone}`);
  };

  const filteredClients = React.useMemo(() => {
    return clients.filter(client => {
      const lowerSearchText = searchText.toLowerCase();
      const hasMatchingProduct = client.products.some(p => {
          const isCampaignMatch = selectedCampaign === 'todas' || p.campaign === selectedCampaign;
          const isCommercialMatch = selectedCommercial === 'todos' || p.commercial === selectedCommercial;
          const contractDate = new Date(p.date);
          const isDateInRange = !date?.from || !date?.to ? true : contractDate >= date.from && contractDate <= date.to;
          return isCampaignMatch && isCommercialMatch && isDateInRange;
      });

      if (!hasMatchingProduct) return false;

      return (
        client.name.toLowerCase().includes(lowerSearchText) ||
        client.dni.toLowerCase().includes(lowerSearchText) ||
        client.phone.includes(searchText)
      );
    });
  }, [searchText, selectedCampaign, selectedCommercial, date]);

  const hasActivePortal = (client: typeof clients[0]): boolean => {
      return client.products.some(p => {
          const campaign = mockCampaigns.find(c => c.name === p.campaign);
          return campaign?.createClientProfile === true;
      });
  };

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
                    <Input id="search-text" placeholder="Nombre, DNI/CIF, teléfono..." value={searchText} onChange={e => setSearchText(e.target.value)} />
                </div>
                <div>
                    <Label htmlFor="campaign-select">Campaña</Label>
                    <Select value={selectedCampaign} onValueChange={setSelectedCampaign}>
                        <SelectTrigger id="campaign-select">
                            <SelectValue placeholder="Todas las campañas" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="todas">Todas las campañas</SelectItem>
                            <SelectItem value="Campaña Verano Luz y Gas">Campaña Verano Luz y Gas</SelectItem>
                            <SelectItem value="Campaña Ahorro Telefonía">Campaña Ahorro Telefonía</SelectItem>
                            <SelectItem value="Venta de Merchandising">Venta de Merchandising</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
                 <div>
                    <Label htmlFor="commercial-select">Comercial</Label>
                    <Select value={selectedCommercial} onValueChange={setSelectedCommercial}>
                        <SelectTrigger id="commercial-select">
                            <SelectValue placeholder="Todos los comerciales" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="todos">Todos los comerciales</SelectItem>
                            <SelectItem value="Juan Pérez">Juan Pérez</SelectItem>
                            <SelectItem value="Ana López">Ana López</SelectItem>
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

      {/* Client List */}
      <div className="grid gap-6">
        {filteredClients.length > 0 ? (
          filteredClients.map((client, clientIndex) => {
            const hasPortal = hasActivePortal(client);
            return (
             <Card key={client.id} id={clientIndex === 0 ? "client-list-card" : undefined}>
                <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-4">
                    <div className="flex items-center gap-4">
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
                    </div>
                    <div className="flex gap-2">
                        <Button variant="outline" size="sm" onClick={() => handleCallClient(client)}>
                            <Phone className="mr-2 h-4 w-4"/>
                            Llamar
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => handleSendMessage(client, hasPortal)}>
                            {hasPortal ? <MessageSquare className="mr-2 h-4 w-4"/> : <Mail className="mr-2 h-4 w-4"/>}
                            Enviar Mensaje
                        </Button>
                    </div>
                </CardHeader>
                <CardContent>
                    <h4 className="font-semibold mb-2 mt-4">Contratos y Servicios</h4>
                    <div className="border rounded-lg overflow-hidden">
                        <Table>
                            <TableHeader>
                                <TableRow className="bg-gradient-to-r from-primary to-chart-1 text-white">
                                    <TableHead className="text-white rounded-tl-lg">Producto / Servicio</TableHead>
                                    <TableHead className="text-white">Fecha Contratación</TableHead>
                                    <TableHead className="text-white">Estado</TableHead>
                                    <TableHead className="text-right text-white rounded-tr-lg">Grabación</TableHead>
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
            )
          })
        ) : (
            <div className="text-center py-20 border-2 border-dashed rounded-lg">
              <h3 className="text-xl font-medium">No se encontraron clientes</h3>
              <p className="text-md text-muted-foreground mt-2">
                Prueba a ajustar los filtros o añade un cliente nuevo.
              </p>
            </div>
        )}
      </div>
    </div>
    <ClientCreationDialog open={isClientDialogOpen} onOpenChange={setIsClientDialogOpen} onClientCreated={(newClient) => console.log('New client created:', newClient)} />
    <SalesUploadDialog open={isUploadDialogOpen} onOpenChange={setIsUploadDialogOpen} />
    <MessageCreationDialog open={isMessageDialogOpen} onOpenChange={setIsMessageDialogOpen} {...messageDialogProps} />
    </TooltipProvider>
    <Tour steps={tourSteps} isOpen={isTourOpen} onOpenChange={setIsTourOpen} />
    </>
  );
}
