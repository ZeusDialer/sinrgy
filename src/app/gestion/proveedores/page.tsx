
"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PlusCircle, Edit, Trash2, Building, Megaphone, Send, Eye } from "lucide-react";
import { ProviderCreationDialog } from "@/components/provider-creation-dialog";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { CampaignRequestDialog } from "@/components/campaign-request-dialog";
import { CampaignDetailsDialog, type AgreementDetails } from "@/components/campaign-details-dialog";
import type { CampaignField, CampaignType } from "@/app/gestion/campanas/page";


export type Provider = {
  id: string;
  name: string;
  cif: string;
  type: 'synergy' | 'crm';
  email: string;
  phone?: string;
};

// Centralized campaign type
export type Campaign = {
    id: string;
    name: string;
    type: CampaignType;
    providerId: string;
    fields: CampaignField[];
    status: string;
    accountNumber?: string;
    assignedMasters: string[];
}

// Mock data now includes more detailed commercial agreements per campaign
const initialProviders: Provider[] = [
  { id: 'prov-001', name: 'Agencia de Marketing Digital SL', cif: 'B87654321', type: 'synergy', email: 'contacto@marketingdigital.es', phone: '912345678' },
  { id: 'prov-002', name: 'Consultoría Tecnológica PRO', cif: 'A12345678', type: 'crm', email: 'admin@consultoriapro.com', phone: '934567890' },
  { id: 'prov-003', name: 'Servicios de Limpieza Integral', cif: 'C12345679', type: 'crm', email: 'info@limpiezasintegral.com', phone: '956789012' },
];

const initialCampaigns: (Campaign & { agreement: AgreementDetails, inMarketplace: boolean })[] = [
    { 
        id: 'camp-1', name: 'Campaña Verano Luz y Gas', type: 'Energía', providerId: 'prov-001', assignedMasters: ['master-1'], fields: [], status: 'Activa', inMarketplace: true,
        agreement: {
            baseCommission: "15% sobre la primera factura",
            clawbackPolicy: [{ untilDays: 60, penaltyPercentage: 100 }, { untilMonths: 4, penaltyPercentage: 50 }],
            renewalBonus: "5% sobre la primera factura de renovación.",
            operationalCosts: "El proveedor asume el coste de las llamadas. Synergy asume el coste de la licencia de Zeus."
        }
    },
    { 
        id: 'camp-2', name: 'Campaña Ahorro Telefonía', type: 'Telefonía', providerId: 'prov-002', assignedMasters: ['master-1', 'master-2'], fields: [], status: 'Activa', inMarketplace: true,
        agreement: {
            baseCommission: "35€ por alta nueva.",
            clawbackPolicy: [{ untilDays: 90, penaltyPercentage: 100 }],
            renewalBonus: "No aplica.",
            operationalCosts: "No se cubren costes adicionales."
        }
    },
    { id: 'camp-3', name: 'Campaña Pymes Septiembre', type: 'Genérica', providerId: 'prov-001', assignedMasters: [], fields: [], status: 'Borrador', inMarketplace: false, agreement: { baseCommission: "A negociar", clawbackPolicy: [], renewalBonus: "No aplica" } },
    { id: 'camp-4', name: 'Campaña Recuperación Deuda', type: 'Cobranzas', providerId: 'prov-001', assignedMasters: [], fields: [], status: 'Borrador', inMarketplace: true, agreement: { baseCommission: "20% del importe recuperado", clawbackPolicy: [], renewalBonus: "No aplica" } },
];


export default function GestionProveedoresPage() {
    const [providers, setProviders] = React.useState(initialProviders);
    const [campaigns, setCampaigns] = React.useState(initialCampaigns);
    const [isProviderDialogOpen, setIsProviderDialogOpen] = React.useState(false);
    const [editingProvider, setEditingProvider] = React.useState<any | null>(null);
    const [isRequestDialogOpen, setIsRequestDialogOpen] = React.useState(false);
    const [isDetailsDialogOpen, setIsDetailsDialogOpen] = React.useState(false);
    const [selectedCampaign, setSelectedCampaign] = React.useState<{ provider: Provider, campaign: typeof initialCampaigns[0] } | null>(null);


    const handleCreateOrUpdateProvider = (providerData: any) => {
        if (editingProvider) {
            setProviders(prev => prev.map(p => p.id === editingProvider.id ? { ...p, ...providerData } : p));
            // In a real app, you'd handle campaign assignment updates here
        } else {
            const newProvider: Provider = {
                id: `prov-${Date.now()}`,
                ...providerData,
            };
            setProviders(prev => [...prev, newProvider]);
        }
        setEditingProvider(null);
    };

    const handleEdit = (provider: Provider) => {
        const providerCampaigns = campaigns.filter(c => c.providerId === provider.id);
        setEditingProvider({ ...provider, assignedCampaigns: providerCampaigns.map(c => c.id) });
        setIsProviderDialogOpen(true);
    };
    
    const openNewDialog = () => {
        setEditingProvider(null);
        setIsProviderDialogOpen(true);
    }

    const handleDelete = (providerId: string) => {
        setProviders(prev => prev.filter(p => p.id !== providerId));
        setCampaigns(prev => prev.map(c => c.providerId === providerId ? { ...c, providerId: '' } : c));
    };

    const handleRequestCampaign = (provider: Provider, campaign: typeof initialCampaigns[0]) => {
        setSelectedCampaign({ provider, campaign });
        setIsRequestDialogOpen(true);
    };
    
    const handleViewDetails = (provider: Provider, campaign: typeof initialCampaigns[0]) => {
        setSelectedCampaign({ provider, campaign });
        setIsDetailsDialogOpen(true);
    };

    return (
        <>
            <div className="flex flex-1 flex-col p-4 md:p-8">
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h1 className="text-3xl font-bold">Marketplace de Campañas y Proveedores</h1>
                        <p className="text-muted-foreground">
                            Explora campañas, gestiona proveedores y solicita nuevas colaboraciones.
                        </p>
                    </div>
                    <Button onClick={openNewDialog}>
                        <PlusCircle className="mr-2 h-4 w-4" />
                        Añadir Proveedor
                    </Button>
                </div>
                <Card>
                    <CardHeader>
                        <CardTitle>Listado de Proveedores y sus Campañas</CardTitle>
                        <CardDescription>Despliega cada proveedor para ver las campañas que ofrece y solicitar las que te interesen.</CardDescription>
                    </CardHeader>
                    <CardContent>
                       <Accordion type="multiple" className="w-full">
                         {providers.map(provider => {
                           const providerCampaigns = campaigns.filter(c => c.providerId === provider.id && c.inMarketplace);
                           return (
                            <AccordionItem value={provider.id} key={provider.id}>
                                <div className="flex w-full items-center justify-between py-4">
                                    <AccordionTrigger className="text-lg hover:no-underline flex-1 py-0">
                                        <div className="flex items-center gap-4">
                                            <Building className="h-6 w-6 text-primary"/>
                                            <div className="text-left">
                                                <p className="font-semibold">{provider.name}</p>
                                                <Badge variant={provider.type === 'synergy' ? 'default' : 'secondary'} className="mt-1">
                                                    {provider.type === 'synergy' ? 'Partner Synergy' : 'CRM Externo'}
                                                </Badge>
                                            </div>
                                        </div>
                                    </AccordionTrigger>
                                    <div className="flex items-center gap-2 mr-4 pl-4">
                                        <Badge variant="outline"><Megaphone className="mr-2 h-4 w-4"/>{providerCampaigns.length} campañas</Badge>
                                        <Button variant="ghost" size="icon" onClick={(e) => {e.stopPropagation(); handleEdit(provider)}}><Edit className="h-4 w-4" /></Button>
                                        <Button variant="ghost" size="icon" className="text-destructive" onClick={(e) => {e.stopPropagation(); handleDelete(provider.id)}}><Trash2 className="h-4 w-4" /></Button>
                                    </div>
                                </div>
                                <AccordionContent className="p-4 bg-muted/50 rounded-md">
                                    {providerCampaigns.length > 0 ? (
                                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                            {providerCampaigns.map(campaign => (
                                                <Card key={campaign.id} className="flex flex-col">
                                                    <CardHeader>
                                                        <CardTitle className="text-base">{campaign.name}</CardTitle>
                                                        <CardDescription>Tipo: <Badge variant="outline">{campaign.type}</Badge></CardDescription>
                                                    </CardHeader>
                                                    <CardContent className="flex-grow space-y-2">
                                                        <p className="text-sm"><strong>Comisión Base:</strong> {campaign.agreement.baseCommission}</p>
                                                        <p className="text-sm"><strong>Clawback:</strong> {campaign.agreement.clawbackPolicy[0]?.penaltyPercentage}% hasta {campaign.agreement.clawbackPolicy[0]?.untilDays} días</p>
                                                        <p className="text-sm"><strong>Renovación:</strong> {campaign.agreement.renewalBonus}</p>
                                                    </CardContent>
                                                    <div className="p-4 pt-0 flex gap-2">
                                                         <Button variant="outline" className="w-full" onClick={() => handleViewDetails(provider, campaign)}>
                                                            <Eye className="mr-2 h-4 w-4"/> Ver Detalles
                                                        </Button>
                                                         <Button className="w-full" onClick={() => handleRequestCampaign(provider, campaign)}>
                                                            <Send className="mr-2 h-4 w-4"/> Me interesa
                                                        </Button>
                                                    </div>
                                                </Card>
                                            ))}
                                        </div>
                                    ) : (
                                        <p className="text-sm text-center text-muted-foreground py-4">Este proveedor no tiene campañas públicas en el Marketplace.</p>
                                    )}
                                </AccordionContent>
                            </AccordionItem>
                           )
                         })}
                       </Accordion>
                    </CardContent>
                </Card>
            </div>
            <ProviderCreationDialog
                key={editingProvider?.id || 'new'}
                open={isProviderDialogOpen}
                onOpenChange={setIsProviderDialogOpen}
                onProviderCreated={handleCreateOrUpdateProvider}
                initialData={editingProvider}
                campaigns={campaigns}
            />
            <CampaignRequestDialog
                open={isRequestDialogOpen}
                onOpenChange={setIsRequestDialogOpen}
                providerEmail={selectedCampaign?.provider.email}
                providerName={selectedCampaign?.provider.name}
                campaignName={selectedCampaign?.campaign.name}
            />
            <CampaignDetailsDialog
                open={isDetailsDialogOpen}
                onOpenChange={setIsDetailsDialogOpen}
                campaignName={selectedCampaign?.campaign.name}
                agreement={selectedCampaign?.campaign.agreement}
            />
        </>
    );
}
