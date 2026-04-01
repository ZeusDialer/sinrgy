
"use client";

import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PlusCircle, Edit, Trash2, ArrowRight, Zap, Phone, Banknote, Shield, Map, Link, ShoppingCart, FileText, Building, ArrowUpDown, UserCheck } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Tour, TourStep } from "@/components/ui/tour";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { CampaignCreationDialog } from "@/components/campaign-creation-dialog";
import { cn } from "@/lib/utils";


// Schemas y tipos
export type CampaignField = {
    label: string;
    vicidialField?: string;
    required: boolean;
    validationType?: string;
    minLength?: number;
    maxLength?: number;
}

export type UrlParam = {
    paramName: string;
    vicidialField: string;
}

export type CampaignType = 'Energía' | 'Telefonía' | 'Cobranzas' | 'Genérica' | 'URL Externa (iframe)' | 'TPV Virtual';
export type InvoicingType = 'none' | 'single' | 'recurring';

export type Campaign = {
    id: string;
    name: string;
    type: CampaignType;
    fields: CampaignField[];
    status: string;
    accountNumber?: string;
    externalUrl?: string;
    urlParams?: UrlParam[];
    invoicingType: InvoicingType;
    companyId?: string; // ID de la empresa que factura
    clientDescription?: string;
    createClientProfile: boolean;
    showFinancials: boolean;
}

export type CampaignFormValues = Omit<Campaign, 'id' | 'status'>;

const initialCampaigns: Campaign[] = [
    { id: 'camp-1', name: 'Campaña Verano Luz y Gas', type: 'Energía', fields: [ { label: 'Nombre Cliente', vicidialField: 'first_name', required: true }, { label: 'DNI/CIF', vicidialField: 'vendor_lead_code', required: true, validationType: 'dni_cif', minLength: 9, maxLength: 9 }, { label: 'CUPS Luz', required: true, validationType: 'cups', minLength: 20, maxLength: 22 }, { label: 'CUPS Gas', required: false, validationType: 'cups', minLength: 20, maxLength: 22 }, { label: 'Email', vicidialField: 'email', required: true, validationType: 'email' } ], status: 'Activa', invoicingType: 'recurring', companyId: 'comp-1', clientDescription: 'Disfruta de un precio fijo en tu factura de la luz durante todo el año, sin sorpresas. Incluye un 15% de descuento en el término de potencia durante los 6 primeros meses.', createClientProfile: true, showFinancials: true },
    { id: 'camp-2', name: 'Campaña Ahorro Telefonía', type: 'Telefonía', fields: [ { label: 'Nombre Cliente', vicidialField: 'first_name', required: true }, { label: 'Teléfono Contacto', vicidialField: 'phone_number', required: true, validationType: 'phone', minLength: 9, maxLength: 12 }, { label: 'Operador Actual', required: false }, { label: 'Permanencia', required: false, validationType: 'number' } ], status: 'Activa', invoicingType: 'recurring', companyId: 'comp-1', clientDescription: 'La mejor fibra óptica y línea móvil con 50GB de datos a un precio imbatible. Incluye llamadas ilimitadas y roaming en la UE.', createClientProfile: true, showFinancials: false },
    { id: 'camp-3', name: 'Formulario de Cliente Externo', type: 'URL Externa (iframe)', fields: [], status: 'Activa', externalUrl: 'https://synergy-form.example.com/lead-capture', urlParams: [{paramName: 'lead_id', vicidialField: 'lead_id'}, {paramName: 'phone', vicidialField: 'phone_number'}], invoicingType: 'none', companyId: 'comp-1', clientDescription: 'Formulario de captación para leads de proveedores externos.', createClientProfile: false, showFinancials: true },
    { id: 'camp-4', name: 'Venta de Merchandising', type: 'TPV Virtual', fields: [], status: 'Borrador', invoicingType: 'single', companyId: 'comp-1', clientDescription: 'Compra de productos de merchandising oficial de la marca.', createClientProfile: false, showFinancials: true },
];

export const mockCompanies = [
    { id: 'comp-1', name: "Synergy Sales Hub S.L." },
    { id: 'comp-2', name: "Otra Empresa S.L." },
];

export default function GestionCampanasPage() {
  const router = useRouter();
  const [isTourOpen, setIsTourOpen] = useState(false);
  const [campaigns, setCampaigns] = useState(initialCampaigns);
  const [editingCampaign, setEditingCampaign] = useState<Campaign | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [sortConfig, setSortConfig] = useState<{ key: keyof Campaign; direction: 'ascending' | 'descending' } | null>(null);

  const sortedCampaigns = useMemo(() => {
    let sortableCampaigns = [...campaigns];
    if (sortConfig !== null) {
      sortableCampaigns.sort((a, b) => {
        if (a[sortConfig.key] < b[sortConfig.key]) {
          return sortConfig.direction === 'ascending' ? -1 : 1;
        }
        if (a[sortConfig.key] > b[sortConfig.key]) {
          return sortConfig.direction === 'ascending' ? 1 : -1;
        }
        return 0;
      });
    }
    return sortableCampaigns;
  }, [campaigns, sortConfig]);

  const requestSort = (key: keyof Campaign) => {
    let direction: 'ascending' | 'descending' = 'ascending';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    setSortConfig({ key, direction });
  };


  useEffect(() => {
    const shouldStart = sessionStorage.getItem('startCampaignsTour');
    if (shouldStart === 'true') {
        setIsTourOpen(true);
        sessionStorage.removeItem('startCampaignsTour');
    }
  }, []);

  const handleSaveCampaign = (data: Campaign) => {
    if(editingCampaign) {
        setCampaigns(prev => prev.map(c => c.id === editingCampaign.id ? { ...data, id: c.id, status: c.status } : c));
    } else {
        const newCampaign: Campaign = {
            ...data,
            id: `camp-${Date.now()}`,
            status: 'Borrador',
        };
        setCampaigns(prev => [...prev, newCampaign]);
    }
    setIsDialogOpen(false);
    setEditingCampaign(null);
  };
  
  const handleEdit = (campaign: Campaign) => {
    setEditingCampaign(campaign);
    setIsDialogOpen(true);
  };

  const handleAddNew = () => {
    setEditingCampaign(null); // Ensure we are in "create" mode
    setIsDialogOpen(true);
  }
  
   const handleCancel = () => {
    setEditingCampaign(null);
    setIsDialogOpen(false);
   }

  const handleDelete = (campaignId: string) => {
    setCampaigns(prev => prev.filter(c => c.id !== campaignId));
  };
  
  const onTourStepChange = (stepIndex: number) => {
    if (stepIndex === tourSteps.length - 1 && isTourOpen) {
      setTimeout(() => {
        if (confirm("El tour de Campañas ha finalizado. ¿Quieres continuar con el tour de Gestión de Equipos?")) {
            sessionStorage.setItem('startTeamsTour', 'true');
            router.push('/gestion/equipos');
        }
      }, 500);
    }
  };
  
  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'Activa': return 'default';
      case 'Borrador': return 'secondary';
      case 'Archivada': return 'outline';
      default: return 'default';
    }
  }
  
  const getTypeIcon = (type: CampaignType) => {
      switch (type) {
          case 'Energía': return <Zap className="h-4 w-4" />;
          case 'Telefonía': return <Phone className="h-4 w-4" />;
          case 'Cobranzas': return <Banknote className="h-4 w-4" />;
          case 'URL Externa (iframe)': return <Link className="h-4 w-4" />;
          case 'TPV Virtual': return <ShoppingCart className="h-4 w-4" />;
          default: return <Shield className="h-4 w-4" />;
      }
  }

  const getInvoiceBadge = (type: InvoicingType) => {
      switch (type) {
        case 'none': return <Badge variant="destructive">No</Badge>;
        case 'single': return <Badge variant="secondary">Única</Badge>;
        case 'recurring': return <Badge variant="default" className="bg-green-600 hover:bg-green-700">Recurrente</Badge>;
        default: return <Badge variant="outline">N/D</Badge>;
      }
  }
  
  const tourSteps: TourStep[] = [
    { selector: '#campaign-title', title: 'Gestión de Campañas', content: 'Esta es la sección central para definir las plantillas de venta. Cada "campaña" es un formulario que tus agentes usarán para registrar una venta.' },
    { selector: '#new-campaign-btn', title: 'Crear Nueva Campaña', content: 'Usa este botón para abrir el diálogo y crear una nueva campaña. Define el nombre, el tipo y los campos que necesitarán tus agentes.' },
    { selector: '#campaign-table', title: 'Listado de Campañas', content: 'Una vez creada, tu campaña aparecerá aquí. Podrás ver su estado (Borrador, Activa, Archivada) y los campos que has configurado. El siguiente paso del tour es la gestión de equipos.', placement: 'top', },
  ];

  return (
    <TooltipProvider>
      <div className="flex flex-1 flex-col p-4 md:p-8 space-y-8">
        <div className="flex items-center justify-between">
          <div id="campaign-title">
              <h1 className="text-3xl font-bold">Gestión de Campañas</h1>
              <p className="text-muted-foreground">
                  Crea y configura las plantillas de datos para las ventas de cada campaña.
              </p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={() => setIsTourOpen(true)}>
                <Map className="mr-2 h-4 w-4" />
                Hacer un Tour
            </Button>
            <Button id="new-campaign-btn" onClick={handleAddNew}><PlusCircle className="mr-2 h-4 w-4"/>Crear Nueva Campaña</Button>
          </div>
        </div>

        <Card id="campaign-table">
          <CardHeader>
            <CardTitle>Listado de Campañas</CardTitle>
            <CardDescription>Estas son las plantillas de venta que los comerciales pueden utilizar.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="rounded-lg border overflow-hidden">
                <Table>
                    <TableHeader>
                        <TableRow className="bg-gradient-to-r from-primary to-chart-1">
                            <TableHead className="text-white rounded-tl-lg">
                               <Button variant="ghost" className="text-white hover:text-white hover:bg-transparent p-2" onClick={() => requestSort('name')}>
                                 Nombre de la Campaña <ArrowUpDown className="ml-2 h-4 w-4" />
                               </Button>
                            </TableHead>
                            <TableHead className="text-white">
                               <Button variant="ghost" className="text-white hover:text-white hover:bg-transparent p-2" onClick={() => requestSort('type')}>
                                 Tipo <ArrowUpDown className="ml-2 h-4 w-4" />
                               </Button>
                            </TableHead>
                            <TableHead className="text-white">Empresa Facturadora</TableHead>
                            <TableHead className="text-white">
                                <Button variant="ghost" className="text-white hover:text-white hover:bg-transparent p-2" onClick={() => requestSort('invoicingType')}>
                                    Fact. Cliente <ArrowUpDown className="ml-2 h-4 w-4" />
                                </Button>
                            </TableHead>
                             <TableHead className="text-white">Portal Cliente</TableHead>
                            <TableHead className="text-white">
                               <Button variant="ghost" className="text-white hover:text-white hover:bg-transparent p-2" onClick={() => requestSort('status')}>
                                Estado <ArrowUpDown className="ml-2 h-4 w-4" />
                               </Button>
                            </TableHead>
                            <TableHead className="text-right text-white rounded-tr-lg">Acciones</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {sortedCampaigns.map((campaign) => (
                            <TableRow key={campaign.id}>
                                <TableCell className="font-medium">{campaign.name}</TableCell>
                                <TableCell><Badge variant="outline" className="flex items-center gap-2 w-fit">{getTypeIcon(campaign.type)}<span>{campaign.type}</span></Badge></TableCell>
                                <TableCell>
                                    <div className="flex items-center gap-2 text-sm">
                                        <Building className="h-4 w-4 text-muted-foreground"/>
                                        <span>{mockCompanies.find(c => c.id === campaign.companyId)?.name || 'No asignada'}</span>
                                    </div>
                                </TableCell>
                                <TableCell>
                                    {getInvoiceBadge(campaign.invoicingType)}
                                </TableCell>
                                <TableCell>
                                    <Badge variant={campaign.createClientProfile ? 'default' : 'secondary'} className={cn(campaign.createClientProfile && 'bg-blue-600 hover:bg-blue-700')}>
                                        <UserCheck className="mr-1 h-3 w-3" />
                                        {campaign.createClientProfile ? 'Sí' : 'No'}
                                    </Badge>
                                </TableCell>
                                <TableCell><Badge variant={getStatusVariant(campaign.status) as any}>{campaign.status}</Badge></TableCell>
                                <TableCell className="text-right">
                                    <Button variant="ghost" size="icon" onClick={() => handleEdit(campaign)}><Edit className="h-4 w-4" /></Button>
                                    <Button variant="ghost" size="icon" className="text-destructive" onClick={() => handleDelete(campaign.id)}><Trash2 className="h-4 w-4" /></Button>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
          </CardContent>
        </Card>
      </div>
      
      <CampaignCreationDialog 
        open={isDialogOpen} 
        onOpenChange={setIsDialogOpen}
        editingCampaign={editingCampaign}
        onSave={handleSaveCampaign} 
        onCancel={handleCancel}
      />

      <Tour 
        steps={tourSteps} 
        isOpen={isTourOpen} 
        onOpenChange={setIsTourOpen} 
        onStepChange={onTourStepChange}
      />
    </TooltipProvider>
  );
}
