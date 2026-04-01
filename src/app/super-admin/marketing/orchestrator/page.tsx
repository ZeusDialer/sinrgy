
"use client";

import * as React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem } from "@/components/ui/command";
import { Check, ChevronsUpDown, Bot, Zap, Play, Pause, DollarSign, Target, BarChart2, BrainCircuit, Activity, AlertTriangle, RotateCcw, TrendingDown, MoreHorizontal, GalleryVertical, PlusCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { AdCreatorDialog, type AdCreative } from "@/components/ad-creator-dialog";
import { CampaignCreatorDialog } from "@/components/campaign-creator-dialog";

export type CampaignStatus = 'Activa' | 'Pausada' | 'Finalizada' | 'Optimizando';
export type BiddingStrategy = 'Maximizar conversiones' | 'ROAS objetivo' | 'Valor de conversión más alto' | 'CPM objetivo' | 'CPC Manual' | 'IA Propietaria (Value-Based)';
export type BiddingControl = 'Plataforma' | 'Manual' | 'IA Propietaria';
type AlertType = 'CPA Elevado' | 'Fatiga de Creativo' | 'ROAS Bajo';

export interface Campaign {
    id: string;
    platform: 'Google Ads' | 'Meta Ads' | 'DV360';
    name: string;
    status: CampaignStatus;
    budget: number;
    spent: number;
    cpa: number;
    roas: number;
    biddingStrategy: BiddingStrategy;
    controlBy: BiddingControl;
    creatives: AdCreative[];
}

interface AiAlert {
    id: string;
    campaignId: string;
    campaignName: string;
    type: AlertType;
    description: string;
    action: { label: string, function: () => void };
}

const initialCreatives: AdCreative[] = [
    { id: 'creative-1', title: 'Ahorra en tu factura de luz este verano', text: 'Precios imbatibles y energía 100% verde. ¡Calcula tu ahorro ahora!', imageUrl: 'https://picsum.photos/seed/ad1/600/400' },
    { id: 'creative-2', title: '¿Cansado de pagar de más? Descubre la tarifa plana', text: 'Paga lo mismo cada mes sin sorpresas. Oferta por tiempo limitado.', imageUrl: 'https://picsum.photos/seed/ad2/600/400' },
];

const initialCampaigns: Campaign[] = [
  { id: 'g-1', platform: 'Google Ads', name: 'Campaña Tráfico Frío - Verano', status: 'Activa', budget: 5000, spent: 4850, cpa: 25.20, roas: 2.1, biddingStrategy: 'Maximizar conversiones', controlBy: 'Plataforma', creatives: initialCreatives },
  { id: 'm-1', platform: 'Meta Ads', name: 'Campaña Retargeting - Carrito Abandonado', status: 'Activa', budget: 2500, spent: 1800, cpa: 8.50, roas: 7.2, biddingStrategy: 'IA Propietaria (Value-Based)', controlBy: 'IA Propietaria', creatives: [initialCreatives[1]] },
  { id: 'g-2', platform: 'Google Ads', name: 'Campaña Búsqueda de Marca', status: 'Pausada', budget: 1000, spent: 950, cpa: 5.10, roas: 12.1, biddingStrategy: 'ROAS objetivo', controlBy: 'Plataforma', creatives: [] },
  { id: 'dv-1', platform: 'DV360', name: 'Campaña Display - Notoriedad', status: 'Finalizada', budget: 10000, spent: 10000, cpa: 0, roas: 0, biddingStrategy: 'CPM objetivo', controlBy: 'Manual', creatives: [] },
];

export const biddingStrategies: { label: string; value: BiddingStrategy, control: BiddingControl }[] = [
    { label: "Maximizar conversiones", value: 'Maximizar conversiones', control: 'Plataforma' },
    { label: "ROAS objetivo", value: 'ROAS objetivo', control: 'Plataforma' },
    { label: "Valor de conversión más alto", value: 'Valor de conversión más alto', control: 'Plataforma' },
    { label: "CPM objetivo", value: 'CPM objetivo', control: 'Plataforma' },
    { label: "CPC Manual", value: 'CPC Manual', control: 'Manual' },
    { label: "IA Propietaria (Value-Based)", value: 'IA Propietaria (Value-Based)', control: 'IA Propietaria' },
];


export default function MarketingOrchestratorPage() {
    const { toast } = useToast();
    const [campaigns, setCampaigns] = React.useState(initialCampaigns);
    const [alerts, setAlerts] = React.useState<AiAlert[]>([]);
    const [openStrategies, setOpenStrategies] = React.useState<Record<string, boolean>>({});
    const [isOptimizing, setIsOptimizing] = React.useState(false);

    const [isAdCreatorOpen, setIsAdCreatorOpen] = React.useState(false);
    const [isCampaignCreatorOpen, setIsCampaignCreatorOpen] = React.useState(false);
    const [selectedCampaignForAds, setSelectedCampaignForAds] = React.useState<Campaign | null>(null);

    React.useEffect(() => {
        // Simular generación de alertas
        const generatedAlerts: AiAlert[] = [
             { id: 'alert-1', campaignId: 'g-1', campaignName: 'Campaña Tráfico Frío - Verano', type: 'CPA Elevado', description: 'El CPA (€25.20) es un 68% superior al objetivo (€15.00).', action: { label: 'Reducir Puja', function: () => toast({title: "Acción Ejecutada", description: "Se ha enviado la orden de reducir la puja para la campaña g-1."}) } },
             { id: 'alert-2', campaignId: 'm-1', campaignName: 'Campaña Retargeting - Carrito Abandonado', type: 'Fatiga de Creativo', description: 'El CTR ha caído un 30% en los últimos 3 días.', action: { label: 'Pausar y Rotar Creativo', function: () => toast({title: "Acción Ejecutada", description: "El creativo de la campaña m-1 será rotado en las próximas horas."}) } },
        ];
        setAlerts(generatedAlerts);
    }, [toast]);

    const getStatusBadge = (status: CampaignStatus) => {
        switch (status) {
            case 'Activa': return <Badge className="bg-green-600 hover:bg-green-700"><Play className="mr-1 h-3 w-3"/>{status}</Badge>;
            case 'Pausada': return <Badge variant="secondary"><Pause className="mr-1 h-3 w-3"/>{status}</Badge>;
            case 'Optimizando': return <Badge variant="default" className="bg-blue-500"><Loader2 className="mr-2 h-3 w-3 animate-spin"/>{status}</Badge>
            case 'Finalizada': return <Badge variant="outline">{status}</Badge>;
            default: return <Badge>{status}</Badge>;
        }
    };
    
    const getControlBadge = (control: BiddingControl) => {
        switch (control) {
            case 'IA Propietaria': return <Badge variant="outline" className="text-primary border-primary"><BrainCircuit className="mr-1 h-3 w-3"/>{control}</Badge>;
            case 'Plataforma': return <Badge variant="outline" className="text-blue-500 border-blue-500"><Activity className="mr-1 h-3 w-3"/>{control}</Badge>;
            case 'Manual': return <Badge variant="secondary">{control}</Badge>;
            default: return <Badge>{control}</Badge>;
        }
    }
    
    const handleStrategyChange = (campaignId: string, newStrategy: BiddingStrategy) => {
        const strategyInfo = biddingStrategies.find(s => s.value === newStrategy);
        if (!strategyInfo) return;

        setCampaigns(prev => prev.map(c => c.id === campaignId ? { ...c, biddingStrategy: newStrategy, controlBy: strategyInfo.control } : c));
        setOpenStrategies(prev => ({...prev, [campaignId]: false}));
    };

    const handleRunOptimization = async () => {
        setIsOptimizing(true);
        toast({ title: 'Optimizando...', description: 'La IA Propietaria está analizando y ajustando las campañas.'});

        const campaignsToOptimize = campaigns.filter(c => c.controlBy === 'IA Propietaria' && c.status === 'Activa').map(c => c.id);
        setCampaigns(prev => prev.map(c => campaignsToOptimize.includes(c.id) ? {...c, status: 'Optimizando'} : c));

        await new Promise(resolve => setTimeout(resolve, 3000));
        
        setCampaigns(prev => prev.map(c => campaignsToOptimize.includes(c.id) ? {...c, status: 'Activa', cpa: c.cpa * (Math.random() * 0.2 + 0.9) /* -10% to +10% */, roas: c.roas * (Math.random() * 0.2 + 0.95)} : c));

        setIsOptimizing(false);
        toast({ title: '¡Optimización Completa!', description: `${campaignsToOptimize.length} campañas han sido ajustadas por la IA.`});
    }

    const handleOpenAdCreator = (campaign: Campaign) => {
        setSelectedCampaignForAds(campaign);
        setIsAdCreatorOpen(true);
    }
    
    const handleUpdateCreatives = (campaignId: string, newCreatives: AdCreative[]) => {
        setCampaigns(prev => prev.map(c => c.id === campaignId ? { ...c, creatives: newCreatives } : c));
    }

    const handleCreateCampaign = (newCampaignData: Omit<Campaign, 'id' | 'spent' | 'cpa' | 'roas' | 'creatives'>) => {
        const newCampaign: Campaign = {
            ...newCampaignData,
            id: `camp-${Date.now()}`,
            spent: 0,
            cpa: 0,
            roas: 0,
            creatives: [],
        };
        setCampaigns(prev => [newCampaign, ...prev]);
        toast({ title: 'Campaña Creada', description: `La campaña "${newCampaign.name}" se ha añadido al orquestador.`})
    }

    return (
        <>
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold">Orquestador de Campañas de Marketing</h1>
                    <p className="text-muted-foreground">
                        Supervisa, analiza y optimiza el rendimiento de tus campañas de marketing digital con IA.
                    </p>
                </div>
                <Button onClick={handleRunOptimization} disabled={isOptimizing}>
                    {isOptimizing ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <Bot className="mr-2 h-4 w-4" />}
                    {isOptimizing ? 'Optimizando...' : 'Ejecutar Optimización IA'}
                </Button>
            </div>

             <Card>
                <CardHeader>
                    <CardTitle>Alertas del Motor de IA</CardTitle>
                </CardHeader>
                 <CardContent className="grid gap-4 md:grid-cols-2">
                    {alerts.map(alert => (
                        <Alert key={alert.id} variant={alert.type === 'CPA Elevado' || alert.type === 'ROAS Bajo' ? 'destructive' : 'default'}>
                            <AlertTriangle className="h-4 w-4" />
                            <AlertTitle>{alert.type} en "{alert.campaignName}"</AlertTitle>
                            <AlertDescription className="flex items-center justify-between">
                               {alert.description}
                               <Button size="sm" variant="outline" onClick={alert.action.function}>{alert.action.label}</Button>
                            </AlertDescription>
                        </Alert>
                    ))}
                 </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Métricas Clave del Motor de Decisión</CardTitle>
                </CardHeader>
                 <CardContent className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2"><CardTitle className="text-sm font-medium">LTV Medio (Cliente)</CardTitle><DollarSign className="h-4 w-4 text-muted-foreground" /></CardHeader>
                        <CardContent><div className="text-2xl font-bold">€450.75</div></CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2"><CardTitle className="text-sm font-medium">CPA Objetivo Medio</CardTitle><Target className="h-4 w-4 text-muted-foreground" /></CardHeader>
                        <CardContent><div className="text-2xl font-bold">€15.00</div></CardContent>
                    </Card>
                     <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2"><CardTitle className="text-sm font-medium">ROAS Objetivo Medio</CardTitle><BarChart2 className="h-4 w-4 text-muted-foreground" /></CardHeader>
                        <CardContent><div className="text-2xl font-bold">6.5x</div></CardContent>
                    </Card>
                     <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2"><CardTitle className="text-sm font-medium">Presupuesto Asignado IA</CardTitle><BrainCircuit className="h-4 w-4 text-muted-foreground" /></CardHeader>
                        <CardContent><div className="text-2xl font-bold">€2,500</div></CardContent>
                    </Card>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <div className="flex justify-between items-center">
                        <CardTitle>Gestión de Campañas</CardTitle>
                        <Button variant="outline" onClick={() => setIsCampaignCreatorOpen(true)}>
                            <PlusCircle className="mr-2 h-4 w-4" />
                            Crear Campaña
                        </Button>
                    </div>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Plataforma</TableHead>
                                <TableHead>Nombre Campaña</TableHead>
                                <TableHead>Presupuesto (€)</TableHead>
                                <TableHead>CPA (€)</TableHead>
                                <TableHead>ROAS</TableHead>
                                <TableHead>Estrategia de Puja</TableHead>
                                <TableHead>Controlado por</TableHead>
                                <TableHead className="text-center">Estado</TableHead>
                                <TableHead className="text-right">Acciones</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {campaigns.map(campaign => (
                                <TableRow key={campaign.id}>
                                    <TableCell>{campaign.platform}</TableCell>
                                    <TableCell className="font-medium">{campaign.name}</TableCell>
                                    <TableCell>
                                        <div className="flex flex-col">
                                            <span>{campaign.spent.toFixed(2)} / {campaign.budget.toFixed(2)}</span>
                                            <Progress value={(campaign.spent / campaign.budget) * 100} className="h-2 mt-1"/>
                                        </div>
                                    </TableCell>
                                    <TableCell>{campaign.cpa > 0 ? campaign.cpa.toFixed(2) : 'N/A'}</TableCell>
                                    <TableCell>{campaign.roas > 0 ? `${campaign.roas.toFixed(1)}x` : 'N/A'}</TableCell>
                                    <TableCell>
                                         <Popover open={openStrategies[campaign.id]} onOpenChange={(isOpen) => setOpenStrategies(prev => ({...prev, [campaign.id]: isOpen}))}>
                                            <PopoverTrigger asChild>
                                                <Button variant="outline" role="combobox" className="w-[200px] justify-between">
                                                    <span className="truncate">{campaign.biddingStrategy}</span>
                                                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50"/>
                                                </Button>
                                            </PopoverTrigger>
                                            <PopoverContent className="w-[250px] p-0">
                                                <Command>
                                                    <CommandInput placeholder="Buscar estrategia..."/>
                                                    <CommandEmpty>No encontrada.</CommandEmpty>
                                                    <CommandGroup>
                                                        {biddingStrategies.map(strategy => (
                                                            <CommandItem
                                                                key={strategy.value}
                                                                value={strategy.label}
                                                                onSelect={() => handleStrategyChange(campaign.id, strategy.value)}
                                                            >
                                                                <Check className={cn("mr-2 h-4 w-4", campaign.biddingStrategy === strategy.value ? "opacity-100" : "opacity-0")}/>
                                                                {strategy.label}
                                                            </CommandItem>
                                                        ))}
                                                    </CommandGroup>
                                                </Command>
                                            </PopoverContent>
                                        </Popover>
                                    </TableCell>
                                    <TableCell>{getControlBadge(campaign.controlBy)}</TableCell>
                                    <TableCell className="text-center">{getStatusBadge(campaign.status)}</TableCell>
                                    <TableCell className="text-right">
                                       <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button variant="ghost" size="icon"><MoreHorizontal className="h-4 w-4"/></Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end">
                                                <DropdownMenuItem onClick={() => setCampaigns(prev => prev.map(c => c.id === campaign.id ? {...c, status: c.status === 'Activa' ? 'Pausada' : 'Activa'} : c))}>
                                                    {campaign.status === 'Activa' ? <Pause className="mr-2 h-4 w-4"/> : <Play className="mr-2 h-4 w-4"/>}
                                                    <span>{campaign.status === 'Activa' ? 'Pausar' : 'Reanudar'}</span>
                                                </DropdownMenuItem>
                                                 <DropdownMenuItem onClick={() => handleOpenAdCreator(campaign)}>
                                                    <GalleryVertical className="mr-2 h-4 w-4" />
                                                    <span>Gestionar Creativos</span>
                                                 </DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            <AdCreatorDialog
                key={selectedCampaignForAds?.id}
                open={isAdCreatorOpen}
                onOpenChange={setIsAdCreatorOpen}
                campaign={selectedCampaignForAds}
                onCreativesChange={handleUpdateCreatives}
            />
            <CampaignCreatorDialog
                open={isCampaignCreatorOpen}
                onOpenChange={setIsCampaignCreatorOpen}
                onCreateCampaign={handleCreateCampaign}
            />
        </>
    );
}
